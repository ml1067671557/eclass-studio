package com.kemai.student;

import com.kemai.common.BusinessException;
import com.kemai.student.dto.ExplainReceiptView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExplainReceiptService {

    private final JdbcTemplate jdbcTemplate;

    public ExplainReceiptView save(Long studentId, Long questionId, String content, int duration) {
        if (content == null || content.trim().length() < 4) {
            throw new BusinessException("EXPLAIN_TOO_SHORT", "再写两句，把错因说清楚", HttpStatus.BAD_REQUEST);
        }
        Long exists = jdbcTemplate.queryForObject("select count(*) from questions where id = ?", Long.class, questionId);
        if (exists == null || exists == 0) throw new BusinessException("QUESTION_NOT_FOUND", "题目不存在", HttpStatus.NOT_FOUND);
        jdbcTemplate.update("""
                insert into explain_receipts (student_id, question_id, content, duration_seconds)
                values (?, ?, ?, ?)
                """, studentId, questionId, content.trim(), Math.max(0, duration));
        return studentReceipts(studentId, 1).stream().findFirst().orElse(null);
    }

    public List<ExplainReceiptView> studentReceipts(Long studentId, int limit) {
        return jdbcTemplate.query("""
                select r.id, r.question_id, r.content, r.duration_seconds, r.created_at, q.stem
                from explain_receipts r join questions q on q.id = r.question_id
                where r.student_id = ? order by r.id desc limit ?
                """, (rs, i) -> new ExplainReceiptView(rs.getLong("id"), rs.getLong("question_id"), rs.getString("stem"),
                rs.getString("content"), rs.getInt("duration_seconds"),
                rs.getObject("created_at", java.time.OffsetDateTime.class)), studentId, Math.min(20, Math.max(1, limit)));
    }

    public List<ExplainReceiptView> parentReceipts(Long parentId, Long childId) {
        Long bound = jdbcTemplate.queryForObject("""
                select count(*) from parent_student_bindings where parent_id = ? and student_id = ? and unbound_at is null
                """, Long.class, parentId, childId);
        if (bound == null || bound == 0) throw new BusinessException("FORBIDDEN", "没有绑定这个孩子", HttpStatus.FORBIDDEN);
        return studentReceipts(childId, 10);
    }
}