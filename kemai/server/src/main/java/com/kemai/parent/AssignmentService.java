package com.kemai.parent;

import com.kemai.common.BusinessException;
import com.kemai.parent.dto.AssignmentView;
import com.kemai.parent.dto.CreateAssignmentRequest;
import com.kemai.parent.dto.StudentAssignmentView;
import com.kemai.student.dto.NotificationView;
import com.kemai.student.dto.PracticeHistoryView;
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
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final JdbcTemplate jdbcTemplate;

    @Transactional
    public AssignmentView create(Long parentId, CreateAssignmentRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            throw new BusinessException("TITLE_REQUIRED", "请填写任务标题", HttpStatus.BAD_REQUEST);
        }
        int count = request.questionCount() == null ? 5 : Math.max(1, Math.min(20, request.questionCount()));
        Long paperId = request.paperId();
        if (paperId != null) {
            List<Map<String, Object>> papers = jdbcTemplate.queryForList("""
                    select p.id, count(pq.question_id) as question_count
                    from papers p left join paper_questions pq on pq.paper_id = p.id
                    where p.id = ? and p.status = 'PUBLISHED' group by p.id
                    """, paperId);
            if (papers.isEmpty()) throw new BusinessException("PAPER_NOT_FOUND", "试卷不存在或未发布", HttpStatus.NOT_FOUND);
            count = ((Number) papers.get(0).get("question_count")).intValue();
        }
        if (request.studentIds() == null || request.studentIds().isEmpty()) {
            throw new BusinessException("STUDENT_REQUIRED", "请选择孩子", HttpStatus.BAD_REQUEST);
        }
        for (Long studentId : request.studentIds()) {
            Long bound = jdbcTemplate.queryForObject("""
                    select count(*) from parent_student_bindings
                    where parent_id = ? and student_id = ? and unbound_at is null
                    """, Long.class, parentId, studentId);
            if (bound == null || bound == 0) {
                throw new BusinessException("FORBIDDEN", "没有绑定这个孩子", HttpStatus.FORBIDDEN);
            }
        }
        int finalCount = count;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into assignments
                        (title, knowledge_point_id, question_count, due_at, created_by, created_by_role, status, paper_id)
                    values (?, ?, ?, ?, ?, 'PARENT', 'ASSIGNED', ?)
                    """, new String[]{"id"});
            ps.setString(1, request.title().trim());
            if (request.knowledgePointId() == null) ps.setObject(2, null); else ps.setLong(2, request.knowledgePointId());
            ps.setInt(3, finalCount);
            if (request.dueAt() == null) ps.setTimestamp(4, null);
            else ps.setTimestamp(4, Timestamp.from(request.dueAt().toInstant()));
            ps.setLong(5, parentId);
            if (paperId == null) ps.setObject(6, null); else ps.setLong(6, paperId);
            return ps;
        }, keyHolder);
        long assignmentId = keyHolder.getKey().longValue();
        for (Long studentId : request.studentIds()) {
            jdbcTemplate.update("insert into assignment_targets (assignment_id, student_id) values (?, ?)", assignmentId, studentId);
            jdbcTemplate.update("""
                    insert into notifications (user_id, type, title, body, related_type, related_id)
                    values (?, 'ASSIGNMENT', ?, ?, 'ASSIGNMENT', ?)
                    """, studentId, "新任务：" + request.title().trim(),
                    "家长给你安排了一组 " + count + " 题的练习，记得完成。", assignmentId);
        }
        return parentAssignments(parentId).stream().filter(a -> a.id().equals(assignmentId)).findFirst()
                .orElseThrow(() -> new BusinessException("ASSIGNMENT_NOT_FOUND", "任务创建失败", HttpStatus.INTERNAL_SERVER_ERROR));
    }

    public List<AssignmentView> parentAssignments(Long parentId) {
        expireOverdue();
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select id, title, question_count, due_at, status, created_at
                from assignments where created_by = ? and created_by_role = 'PARENT'
                order by created_at desc
                """, parentId);
        List<AssignmentView> result = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            long id = ((Number) row.get("id")).longValue();
            List<AssignmentView.Target> targets = jdbcTemplate.query("""
                    select t.student_id, u.display_name, t.status, t.progress
                    from assignment_targets t join users u on u.id = t.student_id
                    where t.assignment_id = ? order by t.id
                    """, (rs, i) -> new AssignmentView.Target(
                    rs.getLong("student_id"), rs.getString("display_name"),
                    rs.getString("status"), rs.getInt("progress")), id);
            result.add(new AssignmentView(id, String.valueOf(row.get("title")),
                    ((Number) row.get("question_count")).intValue(),
                    row.get("due_at") instanceof Timestamp ts ? ts.toInstant().atOffset(java.time.ZoneOffset.ofHours(8)) : null,
                    String.valueOf(row.get("status")),
                    row.get("created_at") instanceof Timestamp ts ? ts.toInstant().atOffset(java.time.ZoneOffset.ofHours(8)) : null,
                    targets));
        }
        return result;
    }

    public List<StudentAssignmentView> studentAssignments(Long studentId) {
        expireOverdue();
        return jdbcTemplate.query("""
                select a.id, a.title, a.question_count, a.due_at, t.status, t.progress,
                       a.paper_id, p.title as paper_title
                from assignment_targets t join assignments a on a.id = t.assignment_id
                left join papers p on p.id = a.paper_id
                where t.student_id = ? order by a.created_at desc
                """, (rs, i) -> new StudentAssignmentView(
                rs.getLong("id"), rs.getString("title"), rs.getInt("question_count"),
                rs.getObject("due_at") == null ? null : rs.getObject("due_at", OffsetDateTime.class),
                rs.getString("status"), rs.getInt("progress"),
                rs.getObject("paper_id") == null ? null : ((Number) rs.getObject("paper_id")).longValue(),
                rs.getString("paper_title")), studentId);
    }

    @Transactional
    public int expireOverdue() {
        List<Map<String, Object>> expired = jdbcTemplate.queryForList("""
                select t.assignment_id, t.student_id, a.title
                from assignment_targets t join assignments a on a.id = t.assignment_id
                where a.due_at is not null and a.due_at < now()
                  and t.status in ('ASSIGNED', 'IN_PROGRESS')
                """);
        for (Map<String, Object> row : expired) {
            long assignmentId = ((Number) row.get("assignment_id")).longValue();
            long studentId = ((Number) row.get("student_id")).longValue();
            String title = String.valueOf(row.get("title"));
            jdbcTemplate.update("update assignment_targets set status = 'EXPIRED' where assignment_id = ? and student_id = ?", assignmentId, studentId);
            Integer exists = jdbcTemplate.queryForObject("""
                    select count(*) from notifications where user_id = ? and related_type = 'ASSIGNMENT'
                      and related_id = ? and title like '任务已到期%'
                    """, Integer.class, studentId, assignmentId);
            if (exists == null || exists == 0) {
                jdbcTemplate.update("""
                        insert into notifications (user_id, type, title, body, related_type, related_id)
                        values (?, 'ASSIGNMENT', ?, ?, 'ASSIGNMENT', ?)
                        """, studentId, "任务已到期：" + title, "截止时间已过，未完成部分已标记为到期。", assignmentId);
            }
        }
        return expired.size();
    }

    public List<PracticeHistoryView> history(Long studentId) {
        return jdbcTemplate.query("""
                select s.id, s.mode, s.status, s.total_questions, s.correct_count, s.started_at, s.completed_at,
                       (select count(*) from session_questions q where q.session_id = s.id and q.answered_at is not null) as answered
                from learning_sessions s where s.student_id = ? order by s.started_at desc limit 50
                """, (rs, i) -> new PracticeHistoryView(
                rs.getLong("id"), rs.getString("mode"), rs.getString("status"),
                rs.getInt("total_questions"), rs.getInt("correct_count"), rs.getInt("answered"),
                rs.getObject("started_at", OffsetDateTime.class), rs.getObject("completed_at") == null ? null : rs.getObject("completed_at", OffsetDateTime.class)),
                studentId);
    }

    public List<NotificationView> notifications(Long userId) {
        return jdbcTemplate.query("""
                select id, type, title, body, read_at, created_at from notifications
                where user_id = ? order by created_at desc limit 50
                """, (rs, i) -> new NotificationView(
                rs.getLong("id"), rs.getString("type"), rs.getString("title"), rs.getString("body"),
                rs.getObject("read_at") == null ? null : rs.getObject("read_at", OffsetDateTime.class),
                rs.getObject("created_at", OffsetDateTime.class)), userId);
    }

    public void markRead(Long userId, Long notificationId) {
        jdbcTemplate.update("update notifications set read_at = now() where id = ? and user_id = ?", notificationId, userId);
    }
}