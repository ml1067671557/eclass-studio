package com.kemai.student;

import cn.hutool.json.JSONUtil;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.PaperView;
import com.kemai.student.dto.PracticeSessionView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaperService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");
    private final JdbcTemplate jdbcTemplate;

    public List<PaperView> list(Long studentId) {
        return jdbcTemplate.query("""
                select p.id, p.title, p.subject, p.grade, p.description, p.duration_minutes,
                       p.total_score, p.pass_score, count(pq.question_id) as question_count,
                       coalesce((select max(s.score)
                         from learning_sessions s where s.paper_id = p.id and s.student_id = ?
                           and s.status = 'COMPLETED'), 0) as best_score
                from papers p left join paper_questions pq on pq.paper_id = p.id
                where p.status = 'PUBLISHED'
                  and (p.class_id is null or p.class_id = (select class_id from student_profiles where user_id = ?))
                group by p.id, p.title, p.subject, p.grade, p.description, p.duration_minutes, p.total_score, p.pass_score
                order by p.id desc
                """, (rs, i) -> new PaperView(rs.getLong("id"), rs.getString("title"), rs.getString("subject"),
                rs.getString("grade"), rs.getString("description"), rs.getInt("duration_minutes"),
                rs.getInt("total_score"), rs.getInt("pass_score"), rs.getInt("question_count"),
                rs.getInt("best_score")), studentId, studentId);
    }

    public List<PaperView> availableForParent() {
        return jdbcTemplate.query("""
                select p.id, p.title, p.subject, p.grade, p.description, p.duration_minutes,
                       p.total_score, p.pass_score, count(pq.question_id) as question_count
                from papers p left join paper_questions pq on pq.paper_id = p.id
                where p.status = 'PUBLISHED'
                group by p.id, p.title, p.subject, p.grade, p.description, p.duration_minutes, p.total_score, p.pass_score
                order by p.id desc
                """, (rs, i) -> new PaperView(rs.getLong("id"), rs.getString("title"), rs.getString("subject"),
                rs.getString("grade"), rs.getString("description"), rs.getInt("duration_minutes"),
                rs.getInt("total_score"), rs.getInt("pass_score"), rs.getInt("question_count"), 0));
    }

    @Transactional
    public PracticeSessionView start(Long studentId, Long paperId) {
        return startInternal(studentId, paperId, null);
    }

    @Transactional
    public PracticeSessionView startForAssignment(Long studentId, Long paperId, Long assignmentId) {
        return startInternal(studentId, paperId, assignmentId);
    }

    @Transactional
    private PracticeSessionView startInternal(Long studentId, Long paperId, Long assignmentId) {
        List<Map<String, Object>> papers = jdbcTemplate.queryForList("""
                select id, title, duration_minutes, total_score, pass_score, status,
                       coalesce((select sum(score) from paper_questions where paper_id = ?), total_score) as actual_score
                from papers where id = ?
                """, paperId, paperId);
        if (papers.isEmpty() || !"PUBLISHED".equals(papers.get(0).get("status"))) {
            throw new BusinessException("PAPER_NOT_FOUND", "试卷不存在或未发布", HttpStatus.NOT_FOUND);
        }
        Map<String, Object> paper = papers.get(0);
        List<Map<String, Object>> questions = jdbcTemplate.queryForList("""
                select q.id, q.question_type, q.stem, q.options::text as options_json,
                       coalesce(p.material, q.material, '') as material, q.image_file_ids::text as image_file_ids,
                       q.option_image_ids::text as option_image_ids
                from paper_questions pq join questions q on q.id = pq.question_id
                left join questions p on p.id = q.parent_question_id
                where pq.paper_id = ? order by pq.position
                """, paperId);
        if (questions.isEmpty()) throw new BusinessException("PAPER_EMPTY", "试卷还没有题目", HttpStatus.BAD_REQUEST);
        int duration = ((Number) paper.get("duration_minutes")).intValue();
        jdbcTemplate.update("""
                update learning_sessions set status = 'ABANDONED'
                where student_id = ? and mode = 'QUIZ' and status = 'IN_PROGRESS'
                """, studentId);
        OffsetDateTime deadline = OffsetDateTime.now(ZONE).plusMinutes(duration);
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into learning_sessions
                        (student_id, mode, status, total_questions, started_at, deadline_at, exam_duration_seconds, paper_id, assignment_id)
                    values (?, 'QUIZ', 'IN_PROGRESS', ?, now(), ?, ?, ?, ?)
                    """, new String[]{"id"});
            ps.setLong(1, studentId);
            ps.setInt(2, questions.size());
            ps.setTimestamp(3, Timestamp.from(deadline.toInstant()));
            ps.setInt(4, duration * 60);
            ps.setLong(5, paperId);
            if (assignmentId == null) ps.setObject(6, null); else ps.setLong(6, assignmentId);
            return ps;
        }, keyHolder);
        long sessionId = keyHolder.getKey().longValue();
        for (int i = 0; i < questions.size(); i++) {
            Map<String, Object> q = questions.get(i);
            jdbcTemplate.update("insert into session_questions (session_id, question_id, position) values (?, ?, ?)",
                    sessionId, ((Number) q.get("id")).longValue(), i + 1);
        }
        List<PracticeSessionView.QuestionCard> cards = questions.stream().map(q -> new PracticeSessionView.QuestionCard(
                ((Number) q.get("id")).longValue(), String.valueOf(q.get("question_type")), String.valueOf(q.get("stem")),
                String.valueOf(q.get("material")), JSONUtil.toBean(String.valueOf(q.get("options_json")), Map.class),
                JSONUtil.toList(String.valueOf(q.get("image_file_ids")), Long.class),
                (Map<String, java.util.List<Long>>) JSONUtil.toBean(String.valueOf(q.get("option_image_ids")), Map.class))).toList();
        return new PracticeSessionView(sessionId, "QUIZ", cards.size(), deadline, duration * 60, 0, cards,
                paperId, String.valueOf(paper.get("title")), ((Number) paper.get("actual_score")).intValue(),
                ((Number) paper.get("pass_score")).intValue());
    }
}