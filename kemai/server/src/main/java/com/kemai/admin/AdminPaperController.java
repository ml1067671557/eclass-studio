package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.PreparedStatement;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/papers")
@RequiredArgsConstructor
public class AdminPaperController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping
    public ApiResponse<List<Map<String, Object>>> list() {
        requireAdmin();
        return ApiResponse.ok(jdbcTemplate.queryForList("""
                select p.id, p.title, p.grade, p.duration_minutes, p.total_score, p.pass_score, p.status, p.class_id,
                       count(pq.question_id) as question_count
                from papers p left join paper_questions pq on pq.paper_id = p.id
                group by p.id order by p.id desc
                """));
    }

    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> detail(@PathVariable Long id) {
        requireAdmin();
        List<Map<String, Object>> papers = jdbcTemplate.queryForList("""
                select id, title, description, duration_minutes, total_score, pass_score, status, class_id
                from papers where id = ?
                """, id);
        if (papers.isEmpty()) throw new BusinessException("PAPER_NOT_FOUND", "试卷不存在", HttpStatus.NOT_FOUND);
        Map<String, Object> paper = papers.get(0);
        paper.put("questions", jdbcTemplate.queryForList("""
                select q.id as question_id, q.stem, q.question_type, pq.position, pq.score,
                       (select string_agg(k.name, '、') from question_knowledge_points x
                        join knowledge_points k on k.id = x.knowledge_point_id where x.question_id = q.id) as kp_name
                from paper_questions pq join questions q on q.id = pq.question_id
                where pq.paper_id = ? order by pq.position
                """, id));
        return ApiResponse.ok(paper);
    }

    @PutMapping("/{id}")
    public ApiResponse<Map<String, Object>> save(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        requireAdmin();
        String title = body.get("title") == null ? "" : String.valueOf(body.get("title")).trim();
        if (title.isBlank()) throw new BusinessException("TITLE_REQUIRED", "请填写试卷标题", HttpStatus.BAD_REQUEST);
        int duration = body.get("durationMinutes") == null ? 20 : ((Number) body.get("durationMinutes")).intValue();
        int totalScore = body.get("totalScore") == null ? 100 : ((Number) body.get("totalScore")).intValue();
        int passScore = body.get("passScore") == null ? 60 : ((Number) body.get("passScore")).intValue();
        String description = body.get("description") == null ? "" : String.valueOf(body.get("description"));
        Long classId = body.get("classId") == null ? null : ((Number) body.get("classId")).longValue();
        jdbcTemplate.update("""
                update papers set title = ?, description = ?, duration_minutes = ?, total_score = ?, pass_score = ?, class_id = ?, updated_at = now()
                where id = ?
                """, title, description, duration, totalScore, passScore, classId, id);
        if (body.get("questions") instanceof List<?> questions) {
            jdbcTemplate.update("delete from paper_questions where paper_id = ?", id);
            int position = 1;
            for (Object item : questions) {
                if (!(item instanceof Map<?, ?> row)) continue;
                long questionId = ((Number) row.get("questionId")).longValue();
                int score = row.get("score") == null ? 10 : ((Number) row.get("score")).intValue();
                jdbcTemplate.update("insert into paper_questions (paper_id, question_id, position, score) values (?, ?, ?, ?)",
                        id, questionId, position++, Math.max(1, score));
            }
        } else if (body.get("questionIds") instanceof List<?> questionIds) {
            jdbcTemplate.update("delete from paper_questions where paper_id = ?", id);
            int position = 1;
            for (Object value : questionIds) {
                long questionId = ((Number) value).longValue();
                jdbcTemplate.update("insert into paper_questions (paper_id, question_id, position, score) values (?, ?, ?, ?)",
                        id, questionId, position++, Math.max(1, totalScore / Math.max(1, questionIds.size())));
            }
        }
        return detail(id);
    }

    @PostMapping
    public ApiResponse<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        requireAdmin();
        String title = body.get("title") == null ? "" : String.valueOf(body.get("title")).trim();
        if (title.isBlank()) throw new BusinessException("TITLE_REQUIRED", "请填写试卷标题", HttpStatus.BAD_REQUEST);
        int duration = body.get("durationMinutes") == null ? 20 : ((Number) body.get("durationMinutes")).intValue();
        int totalScore = body.get("totalScore") == null ? 100 : ((Number) body.get("totalScore")).intValue();
        int passScore = body.get("passScore") == null ? 60 : ((Number) body.get("passScore")).intValue();
        String description = body.get("description") == null ? "按知识点覆盖自动生成的周测卷。" : String.valueOf(body.get("description"));
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into papers (title, subject, grade, description, duration_minutes, total_score, pass_score, status, published_at)
                    values (?, '历史', '七年级', ?, ?, ?, ?, 'PUBLISHED', now())
                    """, new String[]{"id"});
            ps.setString(1, title);
            ps.setString(2, description);
            ps.setInt(3, duration);
            ps.setInt(4, totalScore);
            ps.setInt(5, passScore);
            return ps;
        }, keyHolder);
        long paperId = keyHolder.getKey().longValue();
        List<Long> ids = jdbcTemplate.queryForList("""
                select q.id from questions q where q.status = 'PUBLISHED'
                order by random() limit 10
                """, Long.class);
        if (ids.isEmpty()) throw new BusinessException("NO_QUESTIONS", "还没有可组卷的题目", HttpStatus.BAD_REQUEST);
        for (int i = 0; i < ids.size(); i++) {
            jdbcTemplate.update("insert into paper_questions (paper_id, question_id, position, score) values (?, ?, ?, ?)",
                    paperId, ids.get(i), i + 1, Math.max(1, totalScore / ids.size()));
        }
        return ApiResponse.ok(jdbcTemplate.queryForMap("""
                select id, title, duration_minutes, total_score, pass_score, status from papers where id = ?
                """, paperId));
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}