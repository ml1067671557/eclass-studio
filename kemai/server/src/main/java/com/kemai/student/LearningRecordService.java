package com.kemai.student;

import cn.hutool.json.JSONUtil;
import com.kemai.student.dto.AnswerRecordView;
import com.kemai.student.dto.KnowledgeRecordView;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LearningRecordService {

    private final JdbcTemplate jdbcTemplate;

    public List<KnowledgeRecordView> records(Long studentId) {
        return jdbcTemplate.query("""
                select k.id, k.name, k.period, k.module,
                       count(a.id) as attempts,
                       count(a.id) filter (where a.is_correct) as correct,
                       count(a.id) filter (where not a.is_correct) as wrong,
                       max(a.created_at) as last_at
                from knowledge_points k
                left join question_knowledge_points x on x.knowledge_point_id = k.id
                left join questions q on q.id = x.question_id and q.status = 'PUBLISHED'
                left join answer_attempts a on a.question_id = q.id and a.student_id = ?
                group by k.id, k.name, k.period, k.module
                order by case when count(a.id) = 0 then 1 else 0 end, attempts desc, k.id
                """, (rs, i) -> {
            int attempts = rs.getInt("attempts");
            int correct = rs.getInt("correct");
            return new KnowledgeRecordView(rs.getLong("id"), rs.getString("name"), rs.getString("period"),
                    rs.getString("module"), attempts, correct, rs.getInt("wrong"),
                    attempts == 0 ? 0 : (int) Math.round(correct * 100.0 / attempts),
                    rs.getObject("last_at", OffsetDateTime.class));
        }, studentId);
    }

    public List<AnswerRecordView> answers(Long studentId, Long knowledgePointId) {
        return jdbcTemplate.query("""
                select a.id, a.question_id, q.stem, q.question_type, a.selected_answers::text as selected_json,
                       q.correct_answers::text as answers_json, a.is_correct, a.created_at
                from answer_attempts a
                join questions q on q.id = a.question_id
                join question_knowledge_points x on x.question_id = q.id and x.knowledge_point_id = ?
                where a.student_id = ?
                order by a.created_at desc limit 100
                """, (rs, i) -> new AnswerRecordView(rs.getLong("id"), rs.getLong("question_id"),
                rs.getString("stem"), rs.getString("question_type"),
                JSONUtil.toList(rs.getString("selected_json"), String.class),
                JSONUtil.toList(rs.getString("answers_json"), String.class),
                rs.getBoolean("is_correct"), rs.getObject("created_at", OffsetDateTime.class)), knowledgePointId, studentId);
    }
}