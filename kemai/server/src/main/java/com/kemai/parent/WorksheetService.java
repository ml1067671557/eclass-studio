package com.kemai.parent;

import cn.hutool.json.JSONUtil;
import com.kemai.common.BusinessException;
import com.kemai.parent.dto.WorksheetQuestion;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class WorksheetService {

    private final JdbcTemplate jdbcTemplate;

    public List<WorksheetQuestion> forChild(Long parentId, Long childId) {
        Long bound = jdbcTemplate.queryForObject("""
                select count(*) from parent_student_bindings where parent_id = ? and student_id = ? and unbound_at is null
                """, Long.class, parentId, childId);
        if (bound == null || bound == 0) throw new BusinessException("FORBIDDEN", "没有绑定这个孩子", HttpStatus.FORBIDDEN);
        List<WorksheetQuestion> questions = new ArrayList<>(jdbcTemplate.query("""
                select q.id, q.question_type, q.stem, q.material, q.options::text as options_json,
                       q.correct_answers::text as answers_json, q.explanation
                from wrong_items w join questions q on q.id = w.question_id
                where w.student_id = ? and q.status = 'PUBLISHED'
                order by w.wrong_count desc, w.last_wrong_at desc limit 5
                """, (rs, i) -> map(rs), childId));
        if (questions.size() < 5) {
            List<Long> ids = questions.stream().map(WorksheetQuestion::id).toList();
            String exclude = ids.isEmpty() ? "" : " and q.id not in (" + String.join(",", java.util.Collections.nCopies(ids.size(), "?")) + ")";
            List<Object> args = new ArrayList<>(ids);
            args.add(5 - questions.size());
            questions.addAll(jdbcTemplate.query("""
                    select q.id, q.question_type, q.stem, q.material, q.options::text as options_json,
                           q.correct_answers::text as answers_json, q.explanation
                    from questions q where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL'
                    """ + exclude + " order by random() limit ?", (rs, i) -> map(rs), args.toArray()));
        }
        return questions;
    }

    private WorksheetQuestion map(java.sql.ResultSet rs) throws java.sql.SQLException {
        Map<String, String> options = JSONUtil.toBean(rs.getString("options_json"), Map.class);
        List<String> answers = JSONUtil.toList(rs.getString("answers_json"), String.class);
        return new WorksheetQuestion(rs.getLong("id"), rs.getString("question_type"), rs.getString("stem"),
                rs.getString("material"), options, answers, rs.getString("explanation"));
    }
}