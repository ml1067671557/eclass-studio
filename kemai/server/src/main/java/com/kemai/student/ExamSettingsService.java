package com.kemai.student;

import com.kemai.common.BusinessException;
import com.kemai.student.dto.ExamSettingsView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ExamSettingsService {

    private final JdbcTemplate jdbcTemplate;

    public ExamSettingsView get() {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "select question_count, duration_minutes, pass_score from exam_settings where id = 1");
        if (rows.isEmpty()) return new ExamSettingsView(5, 20, 60);
        Map<String, Object> row = rows.get(0);
        return new ExamSettingsView(number(row.get("question_count")), number(row.get("duration_minutes")), number(row.get("pass_score")));
    }

    public ExamSettingsView update(int questionCount, int durationMinutes, int passScore) {
        if (questionCount < 1 || questionCount > 20) throw new BusinessException("INVALID_EXAM", "题量需在 1–20", HttpStatus.BAD_REQUEST);
        if (durationMinutes < 1 || durationMinutes > 120) throw new BusinessException("INVALID_EXAM", "时长需在 1–120 分钟", HttpStatus.BAD_REQUEST);
        if (passScore < 0 || passScore > 100) throw new BusinessException("INVALID_EXAM", "及格线需在 0–100", HttpStatus.BAD_REQUEST);
        jdbcTemplate.update("""
                insert into exam_settings (id, question_count, duration_minutes, pass_score, updated_at)
                values (1, ?, ?, ?, now())
                on conflict (id) do update set question_count = excluded.question_count,
                    duration_minutes = excluded.duration_minutes, pass_score = excluded.pass_score,
                    updated_at = now()
                """, questionCount, durationMinutes, passScore);
        return get();
    }

    private int number(Object value) {
        return value == null ? 0 : ((Number) value).intValue();
    }
}