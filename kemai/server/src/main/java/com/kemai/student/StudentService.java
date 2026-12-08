package com.kemai.student;

import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.AnswerRequest;
import com.kemai.student.dto.AnswerResult;
import com.kemai.student.dto.ExamHistoryView;
import com.kemai.student.dto.KnowledgePointView;
import com.kemai.student.dto.MapView;
import com.kemai.student.dto.PracticeSessionView;
import com.kemai.student.dto.RecommendationView;
import com.kemai.student.dto.PracticeStartRequest;
import com.kemai.student.dto.SessionSummary;
import com.kemai.student.dto.StudentReportView;
import com.kemai.student.dto.StudentSearchView;
import com.kemai.student.dto.StudentTodayView;
import com.kemai.student.dto.TimelinePeriodView;
import com.kemai.student.dto.WrongItemView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class StudentService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");
    private static final String QUESTION_SELECT = """
            select q.id, q.question_type, q.stem, q.options::text as options_json,
                   coalesce(p.material, '') as material, q.image_file_ids::text as image_file_ids,
                   q.option_image_ids::text as option_image_ids
            from questions q
            left join questions p on p.id = q.parent_question_id
            """;

    private final JdbcTemplate jdbcTemplate;
    private final ExamSettingsService examSettingsService;
    private final PaperService paperService;

    public StudentTodayView today(Long studentId) {
        Map<String, Object> user = jdbcTemplate.queryForMap(
                "select display_name from users where id = ?", studentId);
        Map<String, Object> stats = jdbcTemplate.queryForMap("""
                select count(*) as attempts,
                       coalesce(sum(case when is_correct then 1 else 0 end), 0) as correct
                from answer_attempts
                where student_id = ?
                  and (created_at at time zone 'Asia/Shanghai')::date = (now() at time zone 'Asia/Shanghai')::date
                """, studentId);
        int attempts = number(stats.get("attempts"));
        int correct = number(stats.get("correct"));
        int wrong = number(jdbcTemplate.queryForObject(
                "select count(*) from wrong_items where student_id = ? and mastery <> 'MASTERED'",
                Integer.class, studentId));
        int accuracy = attempts == 0 ? 0 : (int) Math.round(correct * 100.0 / attempts);
        String grade = studentGrade(studentId);
        List<StudentTodayView.QuestionCard> questions = dailyPlanCards(studentId, grade, 5);
        return new StudentTodayView(String.valueOf(user.get("display_name")), LocalDate.now(ZONE).toString(),
                attempts, correct, accuracy, wrong, questions, dailyPlanBlockCounts(studentId));
    }

    public List<TimelinePeriodView> timeline() {
        return jdbcTemplate.query("""
                select t.id, t.name, t.start_label, t.end_label, t.summary, t.capital,
                       t.key_events::text as events_json, t.influence, t.people::text as people_json,
                       t.sources::text as sources_json,
                       m.id as map_id, m.name as map_name
                from timeline_periods t
                left join historical_maps m on m.period_id = t.id and m.status = 'ACTIVE'
                where t.status = 'ACTIVE'
                order by t.period_order
                """, (rs, rowNum) -> new TimelinePeriodView(
                rs.getLong("id"), rs.getString("name"), rs.getString("start_label"),
                rs.getString("end_label"), rs.getString("summary"), rs.getString("capital"),
                JSONUtil.toList(rs.getString("events_json"), String.class),
                rs.getString("influence"),
                JSONUtil.toList(rs.getString("people_json"), String.class),
                rs.getObject("map_id") == null ? null : rs.getLong("map_id"),
                rs.getString("map_name"),
                JSONUtil.toList(rs.getString("sources_json"), String.class)));
    }

    public List<KnowledgePointView> knowledgePoints() {
        return jdbcTemplate.query("""
                select k.id, k.name, k.period, k.module, count(q.id) as question_count
                from knowledge_points k
                left join question_knowledge_points qkp on qkp.knowledge_point_id = k.id
                left join questions q on q.id = qkp.question_id and q.status = 'PUBLISHED'
                where k.status = 'ACTIVE'
                group by k.id, k.name, k.period, k.module
                order by k.id
                """, (rs, rowNum) -> new KnowledgePointView(
                rs.getLong("id"), rs.getString("name"), rs.getString("period"),
                rs.getString("module"), rs.getInt("question_count")));
    }

    public List<com.kemai.student.dto.MapGalleryItemView> mapGallery() {
        return jdbcTemplate.query("""
                select m.id, m.name, m.period, m.description, m.image_file_id, count(n.id) as node_count
                from historical_maps m left join map_nodes n on n.map_id = m.id
                where m.status = 'ACTIVE' group by m.id, m.name, m.period, m.description
                order by m.id
                """, (rs, i) -> new com.kemai.student.dto.MapGalleryItemView(rs.getLong("id"), rs.getString("name"),
                rs.getString("period"), rs.getString("description"),
                rs.getObject("image_file_id") == null ? null : rs.getLong("image_file_id"), rs.getInt("node_count")));
    }

    public MapView map(Long mapId) {
        List<Map<String, Object>> maps = jdbcTemplate.queryForList("""
                select id, name, period, description, image_file_id, source_file_id, source_url, source_page
                from historical_maps where id = ? and status = 'ACTIVE'
                """, mapId);
        if (maps.isEmpty()) throw new BusinessException("MAP_NOT_FOUND", "地图不存在", HttpStatus.NOT_FOUND);
        Map<String, Object> m = maps.get(0);
        List<MapView.Node> nodes = jdbcTemplate.query("""
                select id, name, x, y, description, source, question_id
                from map_nodes where map_id = ? order by sort_order, id
                """, (rs, rowNum) -> new MapView.Node(
                rs.getLong("id"), rs.getString("name"), rs.getDouble("x"), rs.getDouble("y"),
                rs.getString("description"), rs.getString("source"),
                rs.getObject("question_id") == null ? null : rs.getLong("question_id")), mapId);
        return new MapView(((Number) m.get("id")).longValue(), String.valueOf(m.get("name")),
                String.valueOf(m.get("period")), m.get("description") == null ? "" : String.valueOf(m.get("description")),
                m.get("image_file_id") == null ? null : ((Number) m.get("image_file_id")).longValue(),
                m.get("source_file_id") == null ? null : ((Number) m.get("source_file_id")).longValue(),
                m.get("source_url") == null ? null : String.valueOf(m.get("source_url")),
                m.get("source_page") == null ? null : ((Number) m.get("source_page")).intValue(), nodes);
    }

    @Transactional
    public void updateWrongMastery(Long studentId, Long id, boolean mastered) {
        int updated = jdbcTemplate.update("""
                update wrong_items set mastery = ?, updated_at = now(),
                    next_review_at = case when ? then null else now() + interval '1 day' end
                where id = ? and student_id = ?
                """, mastered ? "MASTERED" : "TODO", mastered, id, studentId);
        if (updated == 0) throw new BusinessException("WRONG_ITEM_NOT_FOUND", "错题不存在", HttpStatus.NOT_FOUND);
    }

    public List<WrongItemView> wrongItems(Long studentId) {
        return jdbcTemplate.query("""
                select w.id, w.question_id, q.stem, q.question_type, w.wrong_count, w.mastery, w.last_wrong_at,
                       q.options::text as options_json, q.correct_answers::text as answers_json, q.explanation,
                       coalesce((select a.selected_answers::text from answer_attempts a where a.student_id = w.student_id
                        and a.question_id = w.question_id order by a.id desc limit 1), '[]') as selected_json,
                       (select a.cause from answer_attempts a where a.student_id = w.student_id
                        and a.question_id = w.question_id order by a.id desc limit 1) as cause,
                       (select string_agg(k.name, '、') from question_knowledge_points x
                        join knowledge_points k on k.id = x.knowledge_point_id where x.question_id = q.id) as kp_name
                from wrong_items w
                join questions q on q.id = w.question_id
                where w.student_id = ? and q.is_demo = false
                order by case w.mastery when 'TODO' then 0 when 'REVIEWING' then 1 else 2 end,
                         case when w.next_review_at is null or w.next_review_at <= now() then 0 else 1 end,
                         w.next_review_at nulls first, w.last_wrong_at desc
                """, (rs, rowNum) -> new WrongItemView(
                rs.getLong("id"), rs.getLong("question_id"), rs.getString("stem"),
                rs.getString("question_type"), rs.getInt("wrong_count"), rs.getString("mastery"),
                rs.getObject("last_wrong_at", OffsetDateTime.class),
                String.join(",", JSONUtil.toList(rs.getString("selected_json"), String.class)),
                JSONUtil.toList(rs.getString("answers_json"), String.class),
                rs.getString("explanation"), JSONUtil.toBean(rs.getString("options_json"), Map.class),
                rs.getString("kp_name"), rs.getString("cause")), studentId);
    }

    @Transactional
    public PracticeSessionView start(Long studentId, PracticeStartRequest request) {
        String mode = request.mode() == null ? "DAILY" : request.mode().toUpperCase();
        if (!Set.of("DAILY", "REVIEW", "QUIZ", "NODE").contains(mode)) {
            throw new BusinessException("INVALID_MODE", "练习模式不正确", HttpStatus.BAD_REQUEST);
        }
        Long assignmentId = request.assignmentId();
        if (assignmentId != null) {
            List<Map<String, Object>> assignmentPapers = jdbcTemplate.queryForList("""
                    select a.paper_id from assignment_targets t join assignments a on a.id = t.assignment_id
                    where t.assignment_id = ? and t.student_id = ?
                    """, assignmentId, studentId);
            if (!assignmentPapers.isEmpty() && assignmentPapers.get(0).get("paper_id") != null) {
                return paperService.startForAssignment(studentId,
                        ((Number) assignmentPapers.get(0).get("paper_id")).longValue(), assignmentId);
            }
        }
        int assignmentCount = 5;
        Long assignmentKnowledgePointId = null;
        if (assignmentId != null) {
            List<Map<String, Object>> targets = jdbcTemplate.queryForList("""
                    select a.question_count, a.knowledge_point_id from assignment_targets t join assignments a on a.id = t.assignment_id
                    where t.assignment_id = ? and t.student_id = ?
                    """, assignmentId, studentId);
            if (targets.isEmpty()) throw new BusinessException("ASSIGNMENT_NOT_FOUND", "任务不存在", HttpStatus.NOT_FOUND);
            assignmentCount = number(targets.get(0).get("question_count"));
            if (targets.get(0).get("knowledge_point_id") != null) {
                assignmentKnowledgePointId = ((Number) targets.get(0).get("knowledge_point_id")).longValue();
            }
        }
        jdbcTemplate.query("select pg_advisory_xact_lock(hashtext(?))", rs -> { }, "kemai-session:" + studentId + ":" + mode);
        PracticeSessionView active = request.questionId() == null ? findActiveSession(studentId, mode) : null;
        if (active != null && assignmentId != null) {
            jdbcTemplate.update("update learning_sessions set status = 'ABANDONED' where id = ?", active.sessionId());
            active = null;
        }
        if (active != null && "NODE".equals(mode) && request.knowledgePointId() != null
                && !sessionContainsKnowledgePoint(active.sessionId(), request.knowledgePointId())) {
            jdbcTemplate.update("update learning_sessions set status = 'ABANDONED' where id = ?", active.sessionId());
            active = null;
        }
        if (request.questionId() != null || (request.block() != null && !request.block().isBlank())) {
            jdbcTemplate.update("update learning_sessions set status = 'ABANDONED' where student_id = ? and mode = ? and status = 'IN_PROGRESS'", studentId, mode);
            active = null;
        }
        if (active != null) return active;

        int count = assignmentId != null && assignmentCount > 0
                ? Math.max(1, Math.min(20, assignmentCount))
                : (request.count() == null
                ? ("QUIZ".equals(mode) ? examSettingsService.get().questionCount() : 5)
                : Math.max(1, Math.min(20, request.count())));
        List<PracticeSessionView.QuestionCard> questions;
        if (request.block() != null && !request.block().isBlank()) {
            List<Long> planIds = dailyPlanBlockIds(studentId, request.block());
            questions = cardsByIds(planIds);
            count = questions.size();
        } else if (request.questionId() != null) {
            questions = jdbcTemplate.query(QUESTION_SELECT + "where q.id = ? and q.status = 'PUBLISHED' and q.is_demo = false",
                    questionMapper(), request.questionId());
        } else if ("REVIEW".equals(mode)) {
            questions = jdbcTemplate.query(QUESTION_SELECT + """
                    join wrong_items w on w.question_id = q.id and w.student_id = ? and w.mastery <> 'MASTERED'
                    where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                    order by case when w.next_review_at is null or w.next_review_at <= now() then 0 else 1 end,
                             w.next_review_at nulls first, w.last_wrong_at desc limit ?
                    """, questionMapper(), studentId, count);
        } else if ("NODE".equals(mode)) {
            if (request.knowledgePointId() == null) {
                throw new BusinessException("KNOWLEDGE_POINT_REQUIRED", "知识点练习需要选择知识点", HttpStatus.BAD_REQUEST);
            }
            questions = jdbcTemplate.query(QUESTION_SELECT + """
                    join question_knowledge_points qkp on qkp.question_id = q.id
                    where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                      and qkp.knowledge_point_id = ?
                    order by random() limit ?
                    """, questionMapper(), request.knowledgePointId(), count);
        } else if (assignmentKnowledgePointId != null) {
            questions = jdbcTemplate.query(QUESTION_SELECT + """
                    join question_knowledge_points qkp on qkp.question_id = q.id
                    where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                      and qkp.knowledge_point_id = ?
                    order by random() limit ?
                    """, questionMapper(), assignmentKnowledgePointId, count);
        } else if (Boolean.TRUE.equals(request.onlyPracticed())) {
            questions = jdbcTemplate.query(QUESTION_SELECT + """
                    where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                      and exists (select 1 from answer_attempts a
                                  where a.student_id = ? and a.question_id = q.id)
                    order by random() limit ?
                    """, questionMapper(), studentId, count);
            if (questions.isEmpty()) {
                throw new BusinessException("NO_PRACTICED_QUESTIONS", "还没有练过的知识点，先完成一组练习", HttpStatus.CONFLICT);
            }
        } else {
            questions = "DAILY".equals(mode)
                    ? dailyPlanPracticeCards(studentId, studentGrade(studentId), count)
                    : practiceCards(studentGrade(studentId), count);
        }
        if (questions.isEmpty()) {
            throw new BusinessException("NO_QUESTIONS", "题库还没有可用题目", HttpStatus.CONFLICT);
        }

        int examMinutes = request.durationMinutes() == null
                ? examSettingsService.get().durationMinutes()
                : Math.max(1, Math.min(120, request.durationMinutes()));
        int examSeconds = "QUIZ".equals(mode) ? examMinutes * 60 : 0;
        OffsetDateTime deadline = "QUIZ".equals(mode) ? OffsetDateTime.now(ZONE).plusMinutes(examMinutes) : null;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into learning_sessions
                        (student_id, mode, status, total_questions, started_at, deadline_at, exam_duration_seconds, assignment_id)
                    values (?, ?, 'IN_PROGRESS', ?, ?, ?, ?, ?)
                    """, new String[]{"id"});
            ps.setLong(1, studentId);
            ps.setString(2, mode);
            ps.setInt(3, questions.size());
            ps.setTimestamp(4, Timestamp.from(OffsetDateTime.now(ZONE).toInstant()));
            if (deadline == null) ps.setTimestamp(5, null);
            else ps.setTimestamp(5, Timestamp.from(deadline.toInstant()));
            ps.setInt(6, examSeconds);
            if (assignmentId == null) ps.setObject(7, null); else ps.setLong(7, assignmentId);
            return ps;
        }, keyHolder);
        long sessionId = keyHolder.getKey().longValue();
        for (int i = 0; i < questions.size(); i++) {
            jdbcTemplate.update("insert into session_questions (session_id, question_id, position) values (?, ?, ?)",
                    sessionId, questions.get(i).id(), i + 1);
        }
        Integer answered = jdbcTemplate.queryForObject(
                "select count(*) from session_questions where session_id = ? and answered_at is not null", Integer.class, sessionId);
        return new PracticeSessionView(sessionId, mode, questions.size(), deadline, examSeconds,
                answered == null ? 0 : answered, questions, null, null, 0, 0);
    }

    @Transactional
    public AnswerResult answer(Long studentId, Long sessionId, AnswerRequest request) {
        List<Map<String, Object>> sessions = jdbcTemplate.queryForList("""
                select student_id, mode, status, deadline_at, assignment_id, total_questions from learning_sessions where id = ?
                """, sessionId);
        if (sessions.isEmpty()) throw new BusinessException("SESSION_NOT_FOUND", "练习不存在", HttpStatus.NOT_FOUND);
        Map<String, Object> session = sessions.get(0);
        if (((Number) session.get("student_id")).longValue() != studentId) {
            throw new BusinessException("FORBIDDEN", "无权操作这个练习", HttpStatus.FORBIDDEN);
        }
        if (!"IN_PROGRESS".equals(session.get("status"))) {
            throw new BusinessException("SESSION_COMPLETED", "练习已经结束", HttpStatus.CONFLICT);
        }
        if (session.get("deadline_at") instanceof java.sql.Timestamp deadline
                && OffsetDateTime.now(ZONE).toInstant().isAfter(deadline.toInstant())) {
            throw new BusinessException("EXAM_TIME_UP", "测验时间已到，请交卷", HttpStatus.CONFLICT);
        }
        List<Map<String, Object>> members = jdbcTemplate.queryForList("""
                select question_id, answered_at from session_questions
                where session_id = ? and question_id = ?
                """, sessionId, request.questionId());
        if (members.isEmpty()) {
            throw new BusinessException("QUESTION_NOT_IN_SESSION", "这道题不属于本次练习", HttpStatus.NOT_FOUND);
        }
        if (members.get(0).get("answered_at") != null) {
            throw new BusinessException("ALREADY_ANSWERED", "这道题已经提交过", HttpStatus.CONFLICT);
        }
        int claimed = jdbcTemplate.update("""
                update session_questions set answered_at = now()
                where session_id = ? and question_id = ? and answered_at is null
                """, sessionId, request.questionId());
        if (claimed == 0) throw new BusinessException("ALREADY_ANSWERED", "这道题已经提交过", HttpStatus.CONFLICT);

        Map<String, Object> question = jdbcTemplate.queryForMap("""
                select question_type, correct_answers::text as correct_json, explanation,
                       knowledge_extension, exam_year, exam_region, duplicate_count
                from questions where id = ?
                """, request.questionId());
        Set<String> correct = new LinkedHashSet<>(JSONUtil.toList((String) question.get("correct_json"), String.class));
        Set<String> selected = new LinkedHashSet<>();
        for (String s : request.selectedAnswers()) {
            if (s != null && !s.isBlank()) selected.add(s.trim().toUpperCase());
        }
        boolean isCorrect = !correct.isEmpty() && correct.equals(selected);
        jdbcTemplate.update("""
                insert into answer_attempts
                    (session_id, student_id, question_id, selected_answers, is_correct, cause, duration_seconds)
                values (?, ?, ?, cast(? as jsonb), ?, ?, ?)
                """, sessionId, studentId, request.questionId(), JSONUtil.toJsonStr(selected), isCorrect,
                isCorrect ? null : "WRONG", request.durationSeconds() == null ? 0 : Math.max(0, request.durationSeconds()));
        jdbcTemplate.update("update learning_sessions set correct_count = correct_count + ? where id = ?",
                isCorrect ? 1 : 0, sessionId);
        if (session.get("assignment_id") != null) {
            int answered = jdbcTemplate.queryForObject("select count(*) from session_questions where session_id = ? and answered_at is not null", Integer.class, sessionId);
            int total = ((Number) session.get("total_questions")).intValue();
            jdbcTemplate.update("""
                    update assignment_targets set progress = ?,
                        status = case when status = 'ASSIGNED' then 'IN_PROGRESS' else status end
                    where assignment_id = ? and student_id = ?
                    """,
                    total == 0 ? 0 : (int) Math.round(answered * 100.0 / total),
                    ((Number) session.get("assignment_id")).longValue(), studentId);
        }
        if (!isCorrect) {
            jdbcTemplate.update("""
                    insert into wrong_items
                        (student_id, question_id, wrong_count, last_wrong_at, next_review_at, mastery, created_at, updated_at)
                    values (?, ?, 1, now(), now() + interval '1 day', 'TODO', now(), now())
                    on conflict (student_id, question_id) do update
                    set wrong_count = wrong_items.wrong_count + 1,
                        last_wrong_at = now(),
                        next_review_at = now() + interval '1 day',
                        mastery = 'TODO',
                        updated_at = now()
                    """, studentId, request.questionId());
        } else {
            jdbcTemplate.update("""
                    update wrong_items
                    set mastery = case when mastery = 'TODO' then 'REVIEWING' else 'MASTERED' end,
                        next_review_at = case when mastery = 'TODO' then now() + interval '3 days' else null end,
                        updated_at = now()
                    where student_id = ? and question_id = ? and mastery <> 'MASTERED'
                    """, studentId, request.questionId());
        }
        if ("QUIZ".equals(String.valueOf(session.get("mode")))) {
            return new AnswerResult(isCorrect, List.of(), "", isCorrect ? null : "WRONG", null, null, null, 1);
        }
        return new AnswerResult(isCorrect, new ArrayList<>(correct),
                question.get("explanation") == null ? "" : String.valueOf(question.get("explanation")),
                isCorrect ? null : "WRONG",
                question.get("knowledge_extension") == null ? null : String.valueOf(question.get("knowledge_extension")),
                question.get("exam_year") == null ? null : ((Number) question.get("exam_year")).intValue(),
                question.get("exam_region") == null ? null : String.valueOf(question.get("exam_region")),
                question.get("duplicate_count") == null ? 1 : ((Number) question.get("duplicate_count")).intValue());
    }

    @Transactional
    public SessionSummary complete(Long studentId, Long sessionId) {
        List<Map<String, Object>> sessions = jdbcTemplate.queryForList("""
                select student_id, total_questions, correct_count, status,
                       extract(epoch from (now() - started_at))::int as elapsed
                from learning_sessions where id = ?
                """, sessionId);
        if (sessions.isEmpty()) throw new BusinessException("SESSION_NOT_FOUND", "练习不存在", HttpStatus.NOT_FOUND);
        Map<String, Object> session = sessions.get(0);
        if (((Number) session.get("student_id")).longValue() != studentId) {
            throw new BusinessException("FORBIDDEN", "无权操作这个练习", HttpStatus.FORBIDDEN);
        }
        if (!"COMPLETED".equals(session.get("status"))) {
            jdbcTemplate.update("""
                    update learning_sessions set status = 'COMPLETED', completed_at = now(), duration_seconds = ? where id = ?
                    """, session.get("elapsed"), sessionId);
        }
        int total = number(session.get("total_questions"));
        int correct = number(session.get("correct_count"));
        Integer answered = jdbcTemplate.queryForObject(
                "select count(*) from session_questions where session_id = ? and answered_at is not null",
                Integer.class, sessionId);
        int answeredValue = answered == null ? 0 : answered;
        List<Map<String, Object>> assignmentRows = jdbcTemplate.queryForList(
                "select assignment_id from learning_sessions where id = ? and assignment_id is not null", sessionId);
        if (!assignmentRows.isEmpty()) {
            long assignmentId = ((Number) assignmentRows.get(0).get("assignment_id")).longValue();
            int progress = total == 0 ? 0 : (int) Math.round(answeredValue * 100.0 / total);
            String targetStatus = answeredValue >= total ? "COMPLETED" : (answeredValue > 0 ? "IN_PROGRESS" : "ASSIGNED");
            jdbcTemplate.update("""
                    update assignment_targets set progress = ?, status = ?,
                        completed_at = case when ? = 'COMPLETED' then now() else completed_at end
                    where assignment_id = ? and student_id = ?
                    """, progress, targetStatus, targetStatus, assignmentId, studentId);
            if ("COMPLETED".equals(targetStatus)) {
                String assignmentTitle = jdbcTemplate.queryForObject("select title from assignments where id = ?", String.class, assignmentId);
                List<Map<String, Object>> parents = jdbcTemplate.queryForList(
                        "select parent_id from parent_student_bindings where student_id = ? and unbound_at is null", studentId);
                for (Map<String, Object> parent : parents) {
                    jdbcTemplate.update("""
                            insert into notifications (user_id, type, title, body, related_type, related_id)
                            values (?, 'ASSIGNMENT_COMPLETED', '孩子完成了一项任务', ?, 'ASSIGNMENT', ?)
                            """, ((Number) parent.get("parent_id")).longValue(),
                            "孩子完成了你布置的「" + assignmentTitle + "」任务。", assignmentId);
                }
            }
        }
        int accuracy = total == 0 ? 0 : (int) Math.round(correct * 100.0 / total);
        List<SessionSummary.ReviewItem> review = jdbcTemplate.query("""
                select q.id, sq.position, q.question_type, q.stem, q.options::text as options_json,
                       q.correct_answers::text as answers_json, q.explanation, a.is_correct,
                       coalesce(a.selected_answers::text, '[]') as selected_json,
                       (select string_agg(k.name, '、') from question_knowledge_points x
                        join knowledge_points k on k.id = x.knowledge_point_id where x.question_id = q.id) as kp_name
                from session_questions sq join questions q on q.id = sq.question_id
                left join lateral (
                    select aa.selected_answers, aa.is_correct from answer_attempts aa
                    where aa.student_id = ? and aa.session_id = sq.session_id and aa.question_id = q.id
                    order by aa.id desc limit 1
                ) a on true
                where sq.session_id = ? order by sq.position
                """, (rs, i) -> new SessionSummary.ReviewItem(rs.getLong("id"), rs.getInt("position"),
                rs.getString("question_type"), rs.getString("stem"),
                JSONUtil.toBean(rs.getString("options_json"), Map.class),
                JSONUtil.toList(rs.getString("selected_json"), String.class),
                JSONUtil.toList(rs.getString("answers_json"), String.class),
                rs.getString("explanation"), rs.getBoolean("is_correct"), rs.getString("kp_name")), studentId, sessionId);
        Map<String, Object> scoreRow = jdbcTemplate.queryForMap("""
                select coalesce(sum(pq.score) filter (where a.is_correct), 0) as score,
                       coalesce(sum(pq.score), 0) as max_score
                from paper_questions pq
                join learning_sessions s on s.paper_id = pq.paper_id
                left join lateral (
                    select aa.is_correct from answer_attempts aa
                    where aa.session_id = s.id and aa.question_id = pq.question_id order by aa.id desc limit 1
                ) a on true
                where s.id = ?
                """, sessionId);
        int score = number(scoreRow.get("score"));
        int maxScore = number(scoreRow.get("max_score"));
        jdbcTemplate.update("update learning_sessions set score = ?, max_score = ? where id = ?", score, maxScore, sessionId);
        Map<String, int[]> kpStats = new java.util.LinkedHashMap<>();
        for (SessionSummary.ReviewItem item : review) {
            String name = item.knowledgePoint() == null || item.knowledgePoint().isBlank() ? "未归类知识点" : item.knowledgePoint();
            int[] stat = kpStats.computeIfAbsent(name, k -> new int[]{0, 0});
            stat[0]++;
            if (item.correct()) stat[1]++;
        }
        List<SessionSummary.KnowledgeStat> kpList = kpStats.entrySet().stream().map(e ->
                new SessionSummary.KnowledgeStat(e.getKey(), e.getValue()[0], e.getValue()[1],
                        e.getValue()[0] == 0 ? 0 : (int) Math.round(e.getValue()[1] * 100.0 / e.getValue()[0]))).toList();
        return new SessionSummary(sessionId, total, answeredValue, correct, accuracy, true, review, score, maxScore,
                Math.max(0, total - answeredValue), kpList);
    }

    public StudentSearchView search(Long studentId, String q) {
        String keyword = q == null ? "" : q.trim();
        if (keyword.isBlank()) {
            return new StudentSearchView(List.of(), List.of());
        }
        String like = "%" + keyword + "%";
        List<StudentSearchView.QuestionHit> questions = jdbcTemplate.query("""
                select q.id, q.question_type, q.stem,
                       (select k.name from knowledge_points k join question_knowledge_points x on x.knowledge_point_id = k.id
                        where x.question_id = q.id order by k.id limit 1) as kp_name
                from questions q
                where q.status = 'PUBLISHED' and q.is_demo = false and (q.stem ilike ? or q.source ilike ?)
                order by q.id desc limit 10
                """, (rs, i) -> new StudentSearchView.QuestionHit(rs.getLong("id"), rs.getString("question_type"),
                rs.getString("stem"), rs.getString("kp_name")), like, like);
        List<StudentSearchView.KnowledgeHit> points = jdbcTemplate.query("""
                select id, name, period, description from knowledge_points
                where name ilike ? or description ilike ? order by id limit 8
                """, (rs, i) -> new StudentSearchView.KnowledgeHit(rs.getLong("id"), rs.getString("name"),
                rs.getString("period"), rs.getString("description")), like, like);
        return new StudentSearchView(questions, points);
    }

    public List<RecommendationView> recommendations(Long studentId) {
        return jdbcTemplate.query("""
                select k.id, k.name, count(w.id) as wrong_count
                from wrong_items w
                join question_knowledge_points qkp on qkp.question_id = w.question_id
                join knowledge_points k on k.id = qkp.knowledge_point_id
                where w.student_id = ? and w.mastery <> 'MASTERED'
                group by k.id, k.name
                order by wrong_count desc, k.id
                limit 3
                """, (rs, i) -> new RecommendationView(rs.getLong("id"), rs.getString("name"), rs.getInt("wrong_count"),
                "从这个知识点里错了 " + rs.getInt("wrong_count") + " 道，先补这一块"), studentId);
    }

    public StudentReportView report(Long studentId) {
        Map<String, Object> student = jdbcTemplate.queryForMap(
                "select u.display_name, coalesce(c.name, '') as class_name from users u " +
                "left join student_profiles sp on sp.user_id = u.id " +
                "left join classes c on c.id = sp.class_id where u.id = ?", studentId);
        Map<String, Object> total = jdbcTemplate.queryForMap("""
                select count(*) as answered, count(*) filter (where is_correct) as correct
                from answer_attempts where student_id = ?
                """, studentId);
        Map<String, Object> week = jdbcTemplate.queryForMap("""
                select count(*) as answered, count(*) filter (where is_correct) as correct,
                       count(distinct (created_at at time zone 'Asia/Shanghai')::date) as active_days,
                       coalesce(sum(duration_seconds), 0) as seconds
                from answer_attempts
                where student_id = ? and created_at >= now() - interval '7 days'
                """, studentId);
        int totalAnswered = number(total.get("answered"));
        int totalCorrect = number(total.get("correct"));
        int weekAnswered = number(week.get("answered"));
        int weekCorrect = number(week.get("correct"));
        int accuracy = totalAnswered == 0 ? 0 : (int) Math.round(totalCorrect * 100.0 / totalAnswered);
        int weekAccuracy = weekAnswered == 0 ? 0 : (int) Math.round(weekCorrect * 100.0 / weekAnswered);

        Set<LocalDate> dates = new LinkedHashSet<>();
        jdbcTemplate.query("select distinct (created_at at time zone 'Asia/Shanghai')::date as d " +
                        "from answer_attempts where student_id = ? and created_at >= now() - interval '40 days'",
                rs -> { dates.add(rs.getDate("d").toLocalDate()); }, studentId);
        LocalDate cursor = LocalDate.now(ZONE);
        if (!dates.contains(cursor)) cursor = cursor.minusDays(1);
        int streak = 0;
        while (dates.contains(cursor)) { streak++; cursor = cursor.minusDays(1); }

        List<StudentReportView.KnowledgePointStat> points = jdbcTemplate.query("""
                select k.id, k.name, count(a.id) as attempts,
                       case when count(a.id) = 0 then 0
                            else round(avg(case when a.is_correct then 100.0 else 0 end)) end as rate
                from knowledge_points k
                left join question_knowledge_points qkp on qkp.knowledge_point_id = k.id
                left join questions q on q.id = qkp.question_id and q.status = 'PUBLISHED'
                left join answer_attempts a on a.question_id = q.id and a.student_id = ?
                group by k.id, k.name
                order by case when count(a.id) = 0 then 1 else 0 end, rate asc, attempts desc
                """, (rs, i) -> {
            int rate = ((Number) rs.getObject("rate")).intValue();
            String status = rs.getInt("attempts") == 0 ? "未开始"
                    : rate >= 80 ? "掌握稳定" : rate >= 55 ? "继续巩固" : "优先补强";
            return new StudentReportView.KnowledgePointStat(rs.getLong("id"), rs.getString("name"),
                    rs.getInt("attempts"), rate, status);
        }, studentId);

        List<StudentReportView.TrendPoint> trend = new ArrayList<>();
        Map<String, int[]> trendMap = new java.util.HashMap<>();
        jdbcTemplate.query("""
                select (created_at at time zone 'Asia/Shanghai')::date as d, count(*) as answered,
                       count(*) filter (where is_correct) as correct
                from answer_attempts where student_id = ? and created_at >= now() - interval '6 days'
                group by d
                """, rs -> {
            String key = rs.getDate("d").toString();
            int answered = rs.getInt("answered");
            int correct = rs.getInt("correct");
            trendMap.put(key, new int[]{answered, answered == 0 ? 0 : (int) Math.round(correct * 100.0 / answered)});
        }, studentId);
        for (int i = 6; i >= 0; i--) {
            String key = LocalDate.now(ZONE).minusDays(i).toString();
            int[] value = trendMap.getOrDefault(key, new int[]{0, 0});
            trend.add(new StudentReportView.TrendPoint(key, value[0], value[1]));
        }

        Map<String, Object> wrong = jdbcTemplate.queryForMap(
                "select count(*) as total, count(*) filter (where mastery = 'MASTERED') as mastered " +
                "from wrong_items where student_id = ?", studentId);
        int mastered = number(wrong.get("mastered"));
        int totalWrong = number(wrong.get("total"));

        Map<String, Object> retry = jdbcTemplate.queryForMap("""
                select count(*) as total, count(*) filter (where a.is_correct) as correct
                from wrong_items w
                left join lateral (
                    select aa.is_correct from answer_attempts aa
                    where aa.student_id = w.student_id and aa.question_id = w.question_id
                    order by aa.id desc limit 1
                ) a on true
                where w.student_id = ?
                """, studentId);
        int retryTotal = number(retry.get("total"));
        int retryCorrect = number(retry.get("correct"));
        Integer visibleSeconds = jdbcTemplate.queryForObject("select coalesce(sum(seconds),0) from study_time_daily where user_id = ?", Integer.class, studentId);
        Integer covered = jdbcTemplate.queryForObject("""
                select count(distinct x.knowledge_point_id)
                from answer_attempts a join question_knowledge_points x on x.question_id = a.question_id
                where a.student_id = ?
                """, Integer.class, studentId);
        Map<String, Object> examStats = jdbcTemplate.queryForMap("""
                select count(*) as exam_count, coalesce(avg(s.score), 0) as avg_score,
                       coalesce(sum(greatest(0, s.total_questions -
                           (select count(*) from answer_attempts a where a.session_id = s.id))), 0) as unanswered
                from learning_sessions s where s.student_id = ? and s.mode = 'QUIZ' and s.status = 'COMPLETED'
                """, studentId);
        LocalDate goalWeek = LocalDate.now(ZONE).with(java.time.temporal.TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
        List<Map<String, Object>> goalRows = jdbcTemplate.queryForList("""
                select target_questions, status from weekly_goals
                where student_id = ? and week_start = ? order by id desc limit 1
                """, studentId, goalWeek);
        int goalTarget = goalRows.isEmpty() ? 0 : ((Number) goalRows.get(0).get("target_questions")).intValue();
        String goalStatus = goalRows.isEmpty() ? "NONE" : String.valueOf(goalRows.get(0).get("status"));

        List<StudentReportView.Action> actions = new ArrayList<>();
        if (!points.isEmpty()) {
            StudentReportView.KnowledgePointStat weak = points.get(0);
            actions.add(new StudentReportView.Action("补强「" + weak.name() + "」",
                    "当前正确率 " + weak.correctRate() + "% · " + weak.status(), "/student/knowledge"));
        }
        if (totalWrong > mastered) {
            actions.add(new StudentReportView.Action("清一组错题",
                    "还有 " + (totalWrong - mastered) + " 道题没有掌握", "/student/review"));
        }
        actions.add(new StudentReportView.Action("今天开一组 5 题",
                weekAnswered == 0 ? "本周还没有开始，先走一小步" : "保持节奏，完成今天的一组", "/student/today"));

        return new StudentReportView(
                String.valueOf(student.get("display_name")), String.valueOf(student.get("class_name")),
                streak, totalAnswered, totalCorrect, accuracy,
                weekAnswered, weekCorrect, weekAccuracy, number(week.get("active_days")),
                Math.max(0, number(week.get("seconds")) / 60), mastered, totalWrong, points, trend, actions,
                goalTarget, weekAnswered, goalStatus, retryCorrect, retryTotal,
                covered == null ? 0 : covered, number(examStats.get("exam_count")),
                ((Number) examStats.get("avg_score")).doubleValue(), number(examStats.get("unanswered")),
                visibleSeconds == null ? 0 : visibleSeconds / 60);
    }

    public java.util.List<ExamHistoryView> examHistory(Long studentId) {
        return jdbcTemplate.query("""
                select s.id, coalesce(p.title, '阶段测验') as paper_title, s.total_questions,
                       coalesce(s.score, 0) as score, coalesce(s.max_score, 0) as max_score,
                       case when s.total_questions = 0 then 0
                            else round(s.correct_count * 100.0 / s.total_questions) end as accuracy,
                       s.completed_at
                from learning_sessions s left join papers p on p.id = s.paper_id
                where s.student_id = ? and s.mode = 'QUIZ' and s.status = 'COMPLETED'
                order by s.completed_at desc limit 20
                """, (rs, i) -> new ExamHistoryView(rs.getLong("id"), rs.getString("paper_title"),
                rs.getInt("total_questions"), rs.getInt("score"), rs.getInt("max_score"),
                rs.getInt("accuracy"), rs.getObject("completed_at", OffsetDateTime.class)), studentId);
    }

    public String reportCsv(Long studentId) {
        StudentReportView r = report(studentId);
        StringBuilder sb = new StringBuilder();
        sb.append("\uFEFF指标,值\n");
        sb.append("姓名,").append(csv(r.displayName())).append('\n');
        sb.append("班级,").append(csv(r.className())).append('\n');
        sb.append("总作答,").append(r.totalAnswered()).append('\n');
        sb.append("总正确率,").append(r.accuracy()).append("%\n");
        sb.append("覆盖知识点,").append(r.coveredKnowledgePoints()).append('\n');
        sb.append("已交卷考试,").append(r.examCount()).append('\n');
        sb.append("平均考试分,").append(r.averageExamScore()).append('\n');
        sb.append("考试未作答,").append(r.unanswered()).append('\n');
        sb.append("错题,").append(r.totalWrong()).append('\n');
        sb.append("已掌握错题,").append(r.masteredWrong()).append('\n');
        sb.append("\n知识点,作答次数,正确率,状态\n");
        for (StudentReportView.KnowledgePointStat p : r.knowledgePoints()) {
            sb.append(csv(p.name())).append(',').append(p.attempts()).append(',').append(p.correctRate()).append("%,").append(csv(p.status())).append('\n');
        }
        return sb.toString();
    }

    private String csv(String value) {
        if (value == null) return "";
        return '"' + value.replace("\"", "\"\"") + '"';
    }

    private void bindAssignment(Long sessionId, Long assignmentId, Long studentId) {
        jdbcTemplate.update("update learning_sessions set assignment_id = ? where id = ?", assignmentId, sessionId);
        jdbcTemplate.update("update assignment_targets set status = 'IN_PROGRESS' where assignment_id = ? and student_id = ? and status = 'ASSIGNED'", assignmentId, studentId);
    }

    public PracticeSessionView activeSession(Long studentId, String mode) {
        return findActiveSession(studentId, mode == null ? "DAILY" : mode.toUpperCase());
    }

    private boolean sessionContainsKnowledgePoint(Long sessionId, Long knowledgePointId) {
        Integer count = jdbcTemplate.queryForObject("""
                select count(*) from session_questions sq
                join question_knowledge_points qkp on qkp.question_id = sq.question_id
                where sq.session_id = ? and qkp.knowledge_point_id = ?
                """, Integer.class, sessionId, knowledgePointId);
        return count != null && count > 0;
    }

    private PracticeSessionView findActiveSession(Long studentId, String mode) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select id, mode, total_questions, deadline_at, exam_duration_seconds
                from learning_sessions
                where student_id = ? and mode = ? and status = 'IN_PROGRESS'
                order by id desc limit 1
                """, studentId, mode);
        if (rows.isEmpty()) return null;
        Map<String, Object> row = rows.get(0);
        long sessionId = ((Number) row.get("id")).longValue();
        List<PracticeSessionView.QuestionCard> questions = jdbcTemplate.query(QUESTION_SELECT + """
                join session_questions sq on sq.question_id = q.id
                where sq.session_id = ? order by sq.position
                """, questionMapper(), sessionId);
        if (questions.isEmpty()) return null;
        OffsetDateTime deadline = row.get("deadline_at") instanceof java.sql.Timestamp ts
                ? ts.toInstant().atZone(ZONE).toOffsetDateTime() : null;
        Integer answered = jdbcTemplate.queryForObject(
                "select count(*) from session_questions where session_id = ? and answered_at is not null", Integer.class, sessionId);
        return new PracticeSessionView(sessionId, mode, questions.size(), deadline,
                number(row.get("exam_duration_seconds")), answered == null ? 0 : answered, questions, null, null, 0, 0);
    }

    private List<StudentTodayView.QuestionCard> dailyPlanCards(Long studentId, String grade, int count) {
        return dailyPlanPracticeCards(studentId, grade, count).stream()
                .map(q -> new StudentTodayView.QuestionCard(q.id(), q.type(), q.stem(), q.material(), q.options(), q.imageFileIds(), q.optionImageIds()))
                .toList();
    }

    private List<PracticeSessionView.QuestionCard> dailyPlanPracticeCards(Long studentId, String grade, int count) {
        List<Long> ids = dailyPlanIds(studentId, grade, count);
        if (ids.isEmpty()) return List.of();
        List<PracticeSessionView.QuestionCard> cards = cardsByIds(ids);
        if (cards.isEmpty()) {
            jdbcTemplate.update("delete from daily_plans where student_id = ? and plan_date = ?", studentId, LocalDate.now(ZONE));
            ids = dailyPlanIds(studentId, grade, count);
            cards = cardsByIds(ids);
        }
        return cards;
    }

    private List<Long> dailyPlanIds(Long studentId, String grade, int count) {
        LocalDate today = LocalDate.now(ZONE);
        List<String> existing = jdbcTemplate.queryForList(
                "select question_ids::text from daily_plans where student_id = ? and plan_date = ?",
                String.class, studentId, today);
        if (!existing.isEmpty()) {
            try { return JSONUtil.toList(existing.get(0), Long.class); } catch (Exception ignored) { }
        }
        List<PracticeSessionView.QuestionCard> pool = dailyPlanPool(studentId, grade, count);
        List<Long> ids = pool.stream().map(PracticeSessionView.QuestionCard::id).toList();
        if (ids.isEmpty()) return List.of();
        Map<String, List<Long>> blocks = dailyPlanBlocks(studentId, grade, ids);
        jdbcTemplate.update(
                "insert into daily_plans (student_id, plan_date, question_ids, blocks) values (?, ?, ?::jsonb, ?::jsonb) on conflict (student_id, plan_date) do nothing",
                studentId, today, JSONUtil.toJsonStr(ids), JSONUtil.toJsonStr(blocks));
        List<String> saved = jdbcTemplate.queryForList(
                "select question_ids::text from daily_plans where student_id = ? and plan_date = ?",
                String.class, studentId, today);
        try { return saved.isEmpty() ? ids : JSONUtil.toList(saved.get(0), Long.class); }
        catch (Exception e) { return ids; }
    }

    private Map<String, List<Long>> dailyPlanBlocks(Long studentId, String grade, List<Long> ids) {
        Set<Long> selected = new LinkedHashSet<>(ids);
        List<Long> due = jdbcTemplate.queryForList("""
                select q.id from questions q join wrong_items w on w.question_id = q.id and w.student_id = ?
                where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                  and w.mastery <> 'MASTERED' and (w.next_review_at is null or w.next_review_at <= now())
                """, Long.class, studentId);
        due.retainAll(selected);
        Set<Long> dueSet = new LinkedHashSet<>(due);
        List<Long> weak = jdbcTemplate.queryForList("""
                select distinct q.id from questions q
                join question_knowledge_points qkp on qkp.question_id = q.id
                join wrong_items w on w.question_id = q.id and w.student_id = ?
                where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                """, Long.class, studentId);
        weak.retainAll(selected);
        weak.removeAll(dueSet);
        List<Long> fresh = ids.stream().filter(id -> !dueSet.contains(id) && !weak.contains(id)).toList();
        Map<String, List<Long>> blocks = new java.util.LinkedHashMap<>();
        blocks.put("review", due);
        blocks.put("weak", weak);
        blocks.put("new", fresh);
        return blocks;
    }

    private Map<String, Integer> dailyPlanBlockCounts(Long studentId) {
        List<String> rows = jdbcTemplate.queryForList(
                "select blocks::text from daily_plans where student_id = ? and plan_date = ?",
                String.class, studentId, LocalDate.now(ZONE));
        if (rows.isEmpty() || rows.get(0) == null || rows.get(0).isBlank() || "{}".equals(rows.get(0))) return Map.of();
        try {
            cn.hutool.json.JSONObject o = JSONUtil.parseObj(rows.get(0));
            Map<String, Integer> result = new java.util.LinkedHashMap<>();
            for (String key : List.of("review", "weak", "new")) {
                result.put(key, o.getJSONArray(key) == null ? 0 : o.getJSONArray(key).size());
            }
            return result;
        } catch (Exception e) { return Map.of(); }
    }

    private List<PracticeSessionView.QuestionCard> dailyPlanPool(Long studentId, String grade, int count) {
        java.util.LinkedHashMap<Long, PracticeSessionView.QuestionCard> merged = new java.util.LinkedHashMap<>();
        int dueCount = Math.max(1, Math.round(count * 2.0f / 5));
        List<PracticeSessionView.QuestionCard> due = jdbcTemplate.query(QUESTION_SELECT + """
                join wrong_items w on w.question_id = q.id and w.student_id = ? and w.mastery <> 'MASTERED'
                where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                  and (w.next_review_at is null or w.next_review_at <= now())
                order by w.next_review_at nulls first, w.last_wrong_at desc limit ?
                """, questionMapper(), studentId, dueCount);
        for (PracticeSessionView.QuestionCard q : due) merged.put(q.id(), q);
        for (PracticeSessionView.QuestionCard q : practiceCards(grade, Math.max(count, 10))) {
            merged.putIfAbsent(q.id(), q);
            if (merged.size() >= count) break;
        }
        return merged.values().stream().limit(count).toList();
    }

    private List<Long> dailyPlanBlockIds(Long studentId, String block) {
        List<String> rows = jdbcTemplate.queryForList(
                "select blocks::text from daily_plans where student_id = ? and plan_date = ?",
                String.class, studentId, LocalDate.now(ZONE));
        if (rows.isEmpty() || rows.get(0) == null) return List.of();
        try {
            cn.hutool.json.JSONArray array = JSONUtil.parseObj(rows.get(0)).getJSONArray(block);
            return array == null ? List.of() : JSONUtil.toList(array.toString(), Long.class);
        } catch (Exception e) { return List.of(); }
    }

    private List<PracticeSessionView.QuestionCard> cardsByIds(List<Long> ids) {
        if (ids.isEmpty()) return List.of();
        String placeholders = String.join(",", java.util.Collections.nCopies(ids.size(), "?"));
        String sql = "select q.id, q.question_type, q.stem, q.options::text as options_json, "
                + "coalesce(p.material, '') as material, q.image_file_ids::text as image_file_ids, "
                + "q.option_image_ids::text as option_image_ids from questions q "
                + "left join questions p on p.id = q.parent_question_id where q.id in (" + placeholders + ")";
        List<PracticeSessionView.QuestionCard> found = jdbcTemplate.query(sql, questionMapper(), ids.toArray());
        Map<Long, PracticeSessionView.QuestionCard> byId = found.stream()
                .collect(java.util.stream.Collectors.toMap(PracticeSessionView.QuestionCard::id, q -> q));
        return ids.stream().map(byId::get).filter(java.util.Objects::nonNull).toList();
    }

    private List<StudentTodayView.QuestionCard> questionCards(String grade, int count) {
        return practiceCards(grade, count).stream()
                .map(q -> new StudentTodayView.QuestionCard(q.id(), q.type(), q.stem(), q.material(), q.options(), q.imageFileIds(), q.optionImageIds()))
                .toList();
    }

    private List<PracticeSessionView.QuestionCard> practiceCards(String grade, int count) {
        List<PracticeSessionView.QuestionCard> questions = jdbcTemplate.query("""
                select q.id, q.question_type, q.stem, q.options::text as options_json,
                       coalesce(p.material, '') as material, q.image_file_ids::text as image_file_ids,
                   q.option_image_ids::text as option_image_ids
                from questions q
                left join questions p on p.id = q.parent_question_id
                where q.status = 'PUBLISHED' and q.question_type <> 'MATERIAL' and q.is_demo = false
                  and (? is null or q.grade is null or q.grade = ? or q.grade like ?)
                order by random() limit ?
                """, questionMapper(), grade, grade, grade == null ? null : grade + "%", count);
        return questions;
    }

    private org.springframework.jdbc.core.RowMapper<PracticeSessionView.QuestionCard> questionMapper() {
        return (rs, rowNum) -> new PracticeSessionView.QuestionCard(
                rs.getLong("id"), rs.getString("question_type"), rs.getString("stem"),
                rs.getString("material"), options(rs.getString("options_json")), imageIds(rs.getString("image_file_ids")),
                optionImageIds(rs.getString("option_image_ids")));
    }

    private Map<String, List<Long>> optionImageIds(String json) {
        if (json == null || json.isBlank()) return Map.of();
        try {
            Map<String, Object> raw = JSONUtil.toBean(json, Map.class);
            Map<String, List<Long>> result = new java.util.LinkedHashMap<>();
            for (Map.Entry<String, Object> e : raw.entrySet()) {
                List<Long> ids = new java.util.ArrayList<>();
                for (Object v : (List<?>) e.getValue()) ids.add(((Number) v).longValue());
                result.put(e.getKey(), ids);
            }
            return result;
        } catch (Exception e) { return Map.of(); }
    }

    private List<Long> imageIds(String json) {
        if (json == null || json.isBlank()) return List.of();
        try { return JSONUtil.toList(json, Long.class); } catch (Exception e) { return List.of(); }
    }

    private String studentGrade(Long studentId) {
        List<String> grades = jdbcTemplate.queryForList("""
                select c.grade from student_profiles sp join classes c on c.id = sp.class_id where sp.user_id = ?
                """, String.class, studentId);
        return grades.isEmpty() ? null : grades.get(0);
    }

    private Map<String, String> options(String json) {
        Map<String, String> result = new java.util.LinkedHashMap<>();
        JSONObject obj = JSONUtil.parseObj(json == null ? "{}" : json);
        for (String key : obj.keySet()) result.put(key, obj.getStr(key));
        return result;
    }

    private int number(Object value) {
        if (value == null) return 0;
        return ((Number) value).intValue();
    }
}