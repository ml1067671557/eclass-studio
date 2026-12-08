package com.kemai.parent;

import cn.hutool.json.JSONUtil;
import com.kemai.common.BusinessException;
import com.kemai.parent.dto.WeeklyReportView;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");
    private static final DefaultRedisScript<Long> RELEASE_LOCK = new DefaultRedisScript<>(
            "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
            Long.class);

    private final JdbcTemplate jdbcTemplate;
    private final StringRedisTemplate redisTemplate;

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public WeeklyReportView getWeeklyReport(Long parentId, Long childId) {
        ensureBinding(parentId, childId);
        LocalDate today = LocalDate.now(ZONE);
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = today;
        WeeklyReportView existing = getOrCreate(childId, weekStart, weekEnd, "ON_DEMAND");
        Map<String, Object> livePayload = buildPayload(childId, weekStart, weekEnd);
        jdbcTemplate.update("""
                update report_snapshots set payload = cast(? as jsonb), period_end = ?, generation_source = 'ON_DEMAND'
                where student_id = ? and period_type = 'WEEK' and period_start = ?
                """, JSONUtil.toJsonStr(livePayload), weekEnd, childId, weekStart);
        return new WeeklyReportView(existing.periodStart(), weekEnd, "ON_DEMAND", livePayload);
    }

    public List<WeeklyReportView> history(Long parentId, Long childId) {
        ensureBinding(parentId, childId);
        LocalDate currentWeek = LocalDate.now(ZONE).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        return jdbcTemplate.query("""
                select period_start, period_end, payload::text as payload_json, generation_source
                from report_snapshots
                where student_id = ? and period_type = 'WEEK' and period_start < ?
                order by period_start desc limit 12
                """, (rs, rowNum) -> new WeeklyReportView(
                toLocalDate(rs.getObject("period_start")), toLocalDate(rs.getObject("period_end")),
                rs.getString("generation_source"), JSONUtil.parseObj(rs.getString("payload_json"))), childId, currentWeek);
    }

    @Transactional
    public Map<String, Object> share(Long parentId, Long childId) {
        ensureBinding(parentId, childId);
        WeeklyReportView report = getWeeklyReport(parentId, childId);
        String token = UUID.randomUUID().toString().replace("-", "");
        OffsetDateTime expiresAt = OffsetDateTime.now().atZoneSameInstant(ZONE).toOffsetDateTime().plusDays(7);
        jdbcTemplate.update("""
                update report_snapshots set share_token = ?, share_expires_at = ?
                where student_id = ? and period_type = 'WEEK' and period_start = ?
                """, token, expiresAt, childId, report.periodStart());
        return Map.of("token", token, "expiresAt", expiresAt.toString());
    }

    @Transactional
    public void revokeShare(Long parentId, Long childId) {
        ensureBinding(parentId, childId);
        jdbcTemplate.update("""
                update report_snapshots set share_token = null, share_expires_at = null
                where student_id = ? and period_type = 'WEEK' and share_token is not null
                """, childId);
    }

    public WeeklyReportView getShared(String token) {
        if (token == null || token.isBlank()) {
            throw new BusinessException("SHARE_NOT_FOUND", "分享链接不存在", HttpStatus.NOT_FOUND);
        }
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select period_start, period_end, payload::text as payload_json, generation_source,
                       share_expires_at
                from report_snapshots
                where share_token = ? and period_type = 'WEEK'
                """, token);
        if (rows.isEmpty()) throw new BusinessException("SHARE_NOT_FOUND", "分享链接不存在", HttpStatus.NOT_FOUND);
        Map<String, Object> row = rows.get(0);
        Object expiry = row.get("share_expires_at");
        OffsetDateTime expiresAt = expiry == null ? null
                : expiry instanceof OffsetDateTime time ? time
                : ((java.sql.Timestamp) expiry).toInstant().atZone(ZONE).toOffsetDateTime();
        if (expiresAt == null || expiresAt.isBefore(OffsetDateTime.now().atZoneSameInstant(ZONE).toOffsetDateTime())) {
            throw new BusinessException("SHARE_EXPIRED", "分享链接已过期", HttpStatus.GONE);
        }
        return new WeeklyReportView(toLocalDate(row.get("period_start")), toLocalDate(row.get("period_end")),
                String.valueOf(row.get("generation_source")), JSONUtil.parseObj(String.valueOf(row.get("payload_json"))));
    }

    @Transactional
    public WeeklyReportView generateScheduled(Long childId, LocalDate weekStart, LocalDate weekEnd) {
        return getOrCreate(childId, weekStart, weekEnd, "SCHEDULED");
    }

    private WeeklyReportView getOrCreate(Long childId, LocalDate weekStart, LocalDate weekEnd, String source) {
        WeeklyReportView existing = find(childId, weekStart);
        if (existing != null) return existing;

        String lockKey = "kemai:lock:report:" + childId + ":" + weekStart;
        String lockValue = UUID.randomUUID().toString();
        boolean locked = false;
        try {
            locked = Boolean.TRUE.equals(redisTemplate.opsForValue()
                    .setIfAbsent(lockKey, lockValue, Duration.ofSeconds(30)));
        } catch (Exception ex) {
            log.warn("Report lock unavailable: {}", ex.getMessage());
        }

        if (!locked) {
            // Another request may be generating. Give it a short window, then ask the caller to retry.
            for (int i = 0; i < 6; i++) {
                sleep(200);
                existing = find(childId, weekStart);
                if (existing != null) return existing;
            }
            throw new BusinessException("REPORT_GENERATING", "周报正在生成，请稍后刷新", HttpStatus.CONFLICT);
        }

        try {
            existing = find(childId, weekStart);
            if (existing != null) return existing;
            Map<String, Object> payload = buildPayload(childId, weekStart, weekEnd);
            jdbcTemplate.update("""
                    insert into report_snapshots
                        (student_id, period_type, period_start, period_end, payload, generation_source)
                    values (?, 'WEEK', ?, ?, cast(? as jsonb), ?)
                    on conflict (student_id, period_type, period_start) do nothing
                    """, childId, weekStart, weekEnd, JSONUtil.toJsonStr(payload), source);
            WeeklyReportView created = find(childId, weekStart);
            if (created != null) return created;
            return new WeeklyReportView(weekStart, weekEnd, source, payload);
        } finally {
            if (locked) {
                try {
                    redisTemplate.execute(RELEASE_LOCK, List.of(lockKey), lockValue);
                } catch (Exception ignored) {}
            }
        }
    }

    private WeeklyReportView find(Long childId, LocalDate weekStart) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select period_start, period_end, payload::text as payload_json, generation_source
                from report_snapshots
                where student_id = ? and period_type = 'WEEK' and period_start = ?
                """, childId, weekStart);
        if (rows.isEmpty()) return null;
        Map<String, Object> row = rows.get(0);
        Map<String, Object> payload = JSONUtil.parseObj(String.valueOf(row.get("payload_json")));
        return new WeeklyReportView(
                toLocalDate(row.get("period_start")),
                toLocalDate(row.get("period_end")),
                String.valueOf(row.get("generation_source")),
                payload
        );
    }

    private Map<String, Object> buildPayload(Long childId, LocalDate weekStart, LocalDate weekEnd) {
        Map<String, Object> child = jdbcTemplate.queryForMap("""
                select u.id, u.display_name, u.login_name, u.status, c.name as class_name
                from users u
                left join student_profiles sp on sp.user_id = u.id
                left join classes c on c.id = sp.class_id
                where u.id = ?
                """, childId);

        OffsetDateTime start = weekStart.atStartOfDay(ZONE).toOffsetDateTime();
        OffsetDateTime end = weekEnd.plusDays(1).atStartOfDay(ZONE).toOffsetDateTime();

        Map<String, Object> stats = jdbcTemplate.queryForMap("""
                select count(*) as attempts,
                       coalesce(sum(case when is_correct then 1 else 0 end), 0) as correct,
                       count(distinct (created_at at time zone 'Asia/Shanghai')::date) as active_days
                from answer_attempts
                where student_id = ? and created_at >= ? and created_at < ?
                """, childId, start, end);
        Long attempts = number(stats.get("attempts"));
        Long correct = number(stats.get("correct"));
        Long activeDays = number(stats.get("active_days"));
        Long sessions = jdbcTemplate.queryForObject("""
                select count(*) from learning_sessions
                where student_id = ? and started_at >= ? and started_at < ?
                """, Long.class, childId, start, end);
        Long wrong = jdbcTemplate.queryForObject("""
                select count(*) from wrong_items
                where student_id = ? and mastery <> 'MASTERED'
                  and last_wrong_at >= ? and last_wrong_at < ?
                """, Long.class, childId, start, end);
        int accuracy = attempts == 0 ? 0 : (int) Math.round(correct * 100.0 / attempts);

        String diagnosis;
        if (attempts == 0) {
            diagnosis = "这周还没有足够的学习记录。先完成一组练习，报告才会有内容。";
        } else if (accuracy >= 80) {
            diagnosis = "这周的准确率不错，接下来把错题里的“为什么”说清楚。";
        } else {
            diagnosis = "这周已经开始积累证据，下一步把错因收窄到一个具体问题。";
        }

        List<Map<String, Object>> weakPoints = jdbcTemplate.queryForList("""
                select k.id, k.name, count(*) as wrong_count,
                       max(w.last_wrong_at) as last_wrong_at
                from wrong_items w
                join question_knowledge_points x on x.question_id = w.question_id
                join knowledge_points k on k.id = x.knowledge_point_id
                where w.student_id = ? and w.mastery <> 'MASTERED'
                group by k.id, k.name
                order by count(*) desc, max(w.last_wrong_at) desc
                limit 3
                """, childId);
        String nextAction = weakPoints.isEmpty()
                ? "先完成一组练习，再一起挑一道错题讲清楚。"
                : "先陪孩子复习「" + weakPoints.get(0).get("name") + "」，只讲一道错题。";

        List<Map<String, Object>> sections = new ArrayList<>();
        sections.add(Map.of("title", "这周发生了什么",
                "copy", "完成 " + attempts + " 次作答，学习 " + activeDays + " 天，正确率 " + accuracy + "%。"));
        sections.add(Map.of("title", "还差什么",
                "copy", wrong == 0 ? "暂时没有待复习错题。" : "还有 " + wrong + " 道错题待复习，建议先看错因再重练。"));
        sections.add(Map.of("title", "您可以这样陪他 10 分钟",
                "copy", "让孩子讲一道错题：他当时为什么选错，材料里的哪个词能推翻它。"));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("child", Map.of(
                "id", child.get("id"),
                "displayName", child.get("display_name"),
                "loginName", child.get("login_name"),
                "status", child.get("status"),
                "className", child.get("class_name") == null ? "" : child.get("class_name")
        ));
        payload.put("period", Map.of("start", weekStart.toString(), "end", weekEnd.toString()));
        payload.put("stats", Map.of(
                "attempts", attempts,
                "correct", correct,
                "accuracy", accuracy,
                "activeDays", activeDays,
                "sessions", sessions == null ? 0 : sessions,
                "wrong", wrong == null ? 0 : wrong
        ));
        payload.put("diagnosis", diagnosis);
        payload.put("weakPoints", weakPoints);
        payload.put("nextAction", nextAction);
        payload.put("sections", sections);
        payload.put("actions", List.of(
                "让孩子讲讲：这道错题为什么错。",
                "一起看 2 分钟时间轴，把今天学的放回朝代。",
                "本周内复习 " + (wrong == null ? 0 : wrong) + " 道错题，不用代答。"
        ));
        return payload;
    }

    private void ensureBinding(Long parentId, Long childId) {
        Long count = jdbcTemplate.queryForObject("""
                select count(*) from parent_student_bindings
                where parent_id = ? and student_id = ? and unbound_at is null
                """, Long.class, parentId, childId);
        if (count == null || count == 0) {
            throw new BusinessException("FORBIDDEN", "没有绑定这个孩子", HttpStatus.FORBIDDEN);
        }
    }

    private LocalDate toLocalDate(Object value) {
        if (value instanceof java.sql.Date date) return date.toLocalDate();
        if (value instanceof LocalDate date) return date;
        return LocalDate.parse(String.valueOf(value));
    }

    private Long number(Object value) {
        if (value == null) return 0L;
        if (value instanceof BigDecimal b) return b.longValue();
        return ((Number) value).longValue();
    }

    private void sleep(long millis) {
        try { Thread.sleep(millis); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}