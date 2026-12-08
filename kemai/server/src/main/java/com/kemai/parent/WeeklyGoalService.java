package com.kemai.parent;

import com.kemai.common.BusinessException;
import com.kemai.parent.dto.WeeklyGoalView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class WeeklyGoalService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");
    private final JdbcTemplate jdbcTemplate;

    public List<WeeklyGoalView> studentGoals(Long studentId) {
        LocalDate weekStart = currentWeekStart();
        return jdbcTemplate.query("""
                select g.*, u.display_name as parent_name
                from weekly_goals g join users u on u.id = g.parent_id
                where g.student_id = ? and g.week_start = ? order by g.created_at desc
                """, (rs, i) -> view(rs.getLong("id"), rs.getLong("student_id"), null,
                rs.getLong("parent_id"), rs.getString("parent_name"), rs.getDate("week_start").toLocalDate(),
                rs.getInt("target_questions"), rs.getString("focus_note"), rs.getString("status"),
                rs.getObject("created_at", java.time.OffsetDateTime.class)), studentId, weekStart);
    }

    public List<WeeklyGoalView> parentGoals(Long parentId, Long childId) {
        ensureBinding(parentId, childId);
        LocalDate weekStart = currentWeekStart();
        return jdbcTemplate.query("""
                select g.*, u.display_name as student_name
                from weekly_goals g join users u on u.id = g.student_id
                where g.parent_id = ? and g.student_id = ? and g.week_start = ? order by g.created_at desc
                """, (rs, i) -> view(rs.getLong("id"), rs.getLong("student_id"), rs.getString("student_name"),
                rs.getLong("parent_id"), null, rs.getDate("week_start").toLocalDate(),
                rs.getInt("target_questions"), rs.getString("focus_note"), rs.getString("status"),
                rs.getObject("created_at", java.time.OffsetDateTime.class)), parentId, childId, weekStart);
    }

    @Transactional
    public WeeklyGoalView propose(Long parentId, Long childId, int target, String note) {
        ensureBinding(parentId, childId);
        int goal = Math.max(1, Math.min(50, target));
        LocalDate weekStart = currentWeekStart();
        jdbcTemplate.update("""
                insert into weekly_goals (student_id, parent_id, week_start, target_questions, focus_note, status, proposed_by)
                values (?, ?, ?, ?, ?, 'PROPOSED', ?)
                on conflict (student_id, parent_id, week_start) do update
                set target_questions = excluded.target_questions, focus_note = excluded.focus_note,
                    status = 'PROPOSED', proposed_by = excluded.proposed_by, accepted_at = null, updated_at = now()
                """, childId, parentId, weekStart, goal, note, parentId);
        return parentGoals(parentId, childId).stream().findFirst()
                .orElseThrow(() -> new BusinessException("GOAL_NOT_FOUND", "目标创建失败", HttpStatus.INTERNAL_SERVER_ERROR));
    }

    @Transactional
    public WeeklyGoalView respond(Long studentId, Long goalId, String action, Integer target) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "select id, student_id, target_questions from weekly_goals where id = ?", goalId);
        if (rows.isEmpty() || ((Number) rows.get(0).get("student_id")).longValue() != studentId) {
            throw new BusinessException("GOAL_NOT_FOUND", "目标不存在", HttpStatus.NOT_FOUND);
        }
        int current = ((Number) rows.get(0).get("target_questions")).intValue();
        int next = target == null ? current : Math.max(1, Math.min(current, target));
        String status = "ACCEPT".equalsIgnoreCase(action) ? "ACCEPTED" : "ACCEPTED";
        jdbcTemplate.update("""
                update weekly_goals set target_questions = ?, status = ?, accepted_at = now(), updated_at = now()
                where id = ?
                """, next, status, goalId);
        return studentGoals(studentId).stream().filter(g -> g.id().equals(goalId)).findFirst()
                .orElseThrow(() -> new BusinessException("GOAL_NOT_FOUND", "目标不存在", HttpStatus.NOT_FOUND));
    }

    private WeeklyGoalView view(Long id, Long studentId, String studentName, Long parentId, String parentName,
                                LocalDate weekStart, int target, String note, String status,
                                java.time.OffsetDateTime createdAt) {
        Map<String, Object> stats = jdbcTemplate.queryForMap("""
                select count(*) as answered, coalesce(round(avg(case when is_correct then 100.0 else 0 end)), 0) as accuracy
                from answer_attempts where student_id = ? and created_at >= ? and created_at < ?
                """, studentId, weekStart.atStartOfDay(ZONE).toOffsetDateTime(), weekStart.plusDays(7).atStartOfDay(ZONE).toOffsetDateTime());
        int actual = number(stats.get("answered"));
        String effective = "ACCEPTED".equals(status) && actual >= target ? "COMPLETED" : status;
        return new WeeklyGoalView(id, studentId, studentName, parentId, parentName, weekStart, target, actual,
                number(stats.get("accuracy")), note, effective, createdAt);
    }

    private LocalDate currentWeekStart() {
        return LocalDate.now(ZONE).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    private void ensureBinding(Long parentId, Long childId) {
        Long count = jdbcTemplate.queryForObject("""
                select count(*) from parent_student_bindings where parent_id = ? and student_id = ? and unbound_at is null
                """, Long.class, parentId, childId);
        if (count == null || count == 0) throw new BusinessException("FORBIDDEN", "没有绑定这个孩子", HttpStatus.FORBIDDEN);
    }

    private int number(Object value) {
        return value == null ? 0 : ((Number) value).intValue();
    }
}