package com.kemai.admin;

import cn.hutool.json.JSONUtil;
import com.kemai.admin.dto.AdminKnowledgePointView;
import com.kemai.admin.dto.AdminQuestionRequest;
import com.kemai.admin.dto.AdminQuestionView;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.DigestUtils;
import java.nio.charset.StandardCharsets;

import java.sql.PreparedStatement;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminQuestionService {

    private static final List<String> TYPES = List.of("SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "MATERIAL");

    private final JdbcTemplate jdbcTemplate;

    public Map<String, Object> list(String keyword, String type, String status, String reviewStatus, String grade, Long knowledgePointId, int page, int size) {
        int limit = Math.min(100, Math.max(1, size));
        int offset = Math.max(0, (Math.max(1, page) - 1) * limit);
        StringBuilder where = new StringBuilder(" where 1=1");
        List<Object> args = new ArrayList<>();
        if (keyword != null && !keyword.isBlank()) {
            where.append(" and (q.stem ilike ? or q.source ilike ?)");
            args.add("%" + keyword.trim() + "%"); args.add("%" + keyword.trim() + "%");
        }
        if (type != null && !type.isBlank()) { where.append(" and q.question_type = ?"); args.add(type); }
        if (status != null && !status.isBlank()) { where.append(" and q.status = ?"); args.add(status); }
        if (reviewStatus != null && !reviewStatus.isBlank()) {
            if ("PENDING".equals(reviewStatus)) where.append(" and q.review_status in ('DRAFT', 'PENDING')");
            else { where.append(" and q.review_status = ?"); args.add(reviewStatus); }
        }
        if (grade != null && !grade.isBlank()) { where.append(" and q.grade = ?"); args.add(grade); }
        if (knowledgePointId != null) {
            where.append(" and exists (select 1 from question_knowledge_points x where x.question_id = q.id and x.knowledge_point_id = ?)");
            args.add(knowledgePointId);
        }
        Long total = jdbcTemplate.queryForObject("select count(*) from questions q" + where, Long.class, args.toArray());
        List<Object> pageArgs = new ArrayList<>(args);
        pageArgs.add(limit); pageArgs.add(offset);
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "select q.*, (select count(*) from question_knowledge_points x where x.question_id = q.id) as kp_count "
                        + "from questions q" + where + " order by q.id desc limit ? offset ?",
                pageArgs.toArray());
        List<AdminQuestionView> items = new ArrayList<>();
        for (Map<String, Object> row : rows) items.add(toView(row));
        Long published = jdbcTemplate.queryForObject("select count(*) from questions where status = 'PUBLISHED'", Long.class);
        return Map.of("items", items, "total", total == null ? 0 : total,
                "published", published == null ? 0 : published, "page", page, "size", limit);
    }

    public AdminQuestionView get(Long id) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("select q.* from questions q where q.id = ?", id);
        if (rows.isEmpty()) throw new BusinessException("QUESTION_NOT_FOUND", "题目不存在", HttpStatus.NOT_FOUND);
        return toView(rows.get(0));
    }

    @Transactional
    public AdminQuestionView create(AdminQuestionRequest request) {
        validate(request);
        KeyHolder kh = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into questions
                        (question_type, stem, options, correct_answers, explanation, material, source,
                         source_url, source_site, license_note, exam_year, exam_region, duplicate_count, knowledge_extension,
                         fingerprint, review_status, review_comment, version, difficulty, grade, status)
                    values (?, ?, cast(? as jsonb), cast(? as jsonb), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
                    """, new String[]{"id"});
            bind(ps, request);
            return ps;
        }, kh);
        long id = kh.getKey().longValue();
        bindKnowledgePoints(id, request.knowledgePointIds());
        snapshot(id, 1);
        return get(id);
    }

    @Transactional
    public AdminQuestionView update(Long id, AdminQuestionRequest request) {
        validate(request);
        if (jdbcTemplate.update("""
                update questions set question_type = ?, stem = ?, options = cast(? as jsonb),
                    correct_answers = cast(? as jsonb), explanation = ?, material = ?, source = ?,
                    source_url = ?, source_site = ?, license_note = ?, exam_year = ?, exam_region = ?,
                    duplicate_count = ?, knowledge_extension = ?, fingerprint = ?,
                    review_status = coalesce(?, review_status), review_comment = coalesce(?, review_comment),
                    difficulty = ?, grade = ?, status = ?, version = version + 1, updated_at = now()
                where id = ?
                """, request.type(), request.stem(), JSONUtil.toJsonStr(request.options() == null ? Map.of() : request.options()),
                JSONUtil.toJsonStr(request.correctAnswers() == null ? List.of() : request.correctAnswers()),
                request.explanation(), request.material(), request.source(),
                request.sourceUrl(), request.sourceSite(), request.licenseNote(), request.examYear(), request.examRegion(),
                request.duplicateCount() == null ? 1 : request.duplicateCount(), request.knowledgeExtension(),
                fingerprint(request.stem()),
                request.reviewStatus() == null ? "DRAFT" : request.reviewStatus(), request.reviewComment(),
                request.difficulty() == null ? 3 : request.difficulty(), request.grade(), request.status() == null ? "DRAFT" : request.status(), id) == 0) {
            throw new BusinessException("QUESTION_NOT_FOUND", "题目不存在", HttpStatus.NOT_FOUND);
        }
        jdbcTemplate.update("delete from question_knowledge_points where question_id = ?", id);
        bindKnowledgePoints(id, request.knowledgePointIds());
        Integer version = jdbcTemplate.queryForObject("select version from questions where id = ?", Integer.class, id);
        snapshot(id, version == null ? 1 : version);
        return get(id);
    }
    public List<com.kemai.admin.dto.QuestionVersionView> versions(Long id) {
        return jdbcTemplate.query("""
                select id, version, editor_id, created_at from question_versions
                where question_id = ? order by version desc, id desc
                """, (rs, i) -> new com.kemai.admin.dto.QuestionVersionView(
                rs.getLong("id"), rs.getInt("version"),
                rs.getObject("editor_id") == null ? null : rs.getLong("editor_id"),
                rs.getObject("created_at", java.time.OffsetDateTime.class)), id);
    }

    @Transactional
    public AdminQuestionView review(Long id, String decision, String comment, Long reviewerId) {
        String status = switch (decision == null ? "" : decision.toUpperCase()) {
            case "APPROVE" -> "APPROVED";
            case "REJECT" -> "REJECTED";
            case "PENDING" -> "PENDING";
            default -> "PENDING";
        };
        String questionStatus = "APPROVED".equals(status) ? "PUBLISHED" : "DRAFT";
        jdbcTemplate.update("""
                update questions set review_status = ?, review_comment = ?, reviewer_id = ?, status = ?,
                    version = version + 1, updated_at = now() where id = ?
                """, status, comment, reviewerId, questionStatus, id);
        Integer version = jdbcTemplate.queryForObject("select version from questions where id = ?", Integer.class, id);
        snapshot(id, version == null ? 1 : version);
        return get(id);
    }

    public void archive(Long id) {
        jdbcTemplate.update("update questions set status = 'ARCHIVED', updated_at = now() where id = ?", id);
    }

    public List<AdminKnowledgePointView> knowledgePoints() {
        return jdbcTemplate.query("select id, name, period, module, description from knowledge_points order by id",
                (rs, i) -> new AdminKnowledgePointView(rs.getLong("id"), rs.getString("name"), rs.getString("period"),
                        rs.getString("module"), rs.getString("description")));
    }

    private void bind(PreparedStatement ps, AdminQuestionRequest request) throws java.sql.SQLException {
        ps.setString(1, request.type());
        ps.setString(2, request.stem().trim());
        ps.setString(3, JSONUtil.toJsonStr(request.options() == null ? Map.of() : request.options()));
        ps.setString(4, JSONUtil.toJsonStr(request.correctAnswers() == null ? List.of() : request.correctAnswers()));
        ps.setString(5, request.explanation());
        ps.setString(6, request.material());
        ps.setString(7, request.source());
        ps.setString(8, request.sourceUrl());
        ps.setString(9, request.sourceSite());
        ps.setString(10, request.licenseNote());
        if (request.examYear() == null) ps.setObject(11, null); else ps.setInt(11, request.examYear());
        ps.setString(12, request.examRegion());
        ps.setInt(13, request.duplicateCount() == null ? 1 : request.duplicateCount());
        ps.setString(14, request.knowledgeExtension());
        ps.setString(15, fingerprint(request.stem()));
        ps.setString(16, request.reviewStatus() == null ? "DRAFT" : request.reviewStatus());
        ps.setString(17, request.reviewComment());
        ps.setInt(18, request.difficulty() == null ? 3 : request.difficulty());
        ps.setString(19, request.grade());
        ps.setString(20, request.status() == null ? "DRAFT" : request.status());
    }

    private void bindKnowledgePoints(Long id, List<Long> ids) {
        if (ids == null) return;
        for (Long kp : ids) {
            jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (?, ?) on conflict do nothing", id, kp);
        }
    }

    private void validate(AdminQuestionRequest req) {
        if (req.stem() == null || req.stem().isBlank()) throw new BusinessException("STEM_REQUIRED", "请填写题干", HttpStatus.BAD_REQUEST);
        if (req.type() == null || !TYPES.contains(req.type())) throw new BusinessException("TYPE_INVALID", "不支持的题型", HttpStatus.BAD_REQUEST);
        if (req.type().startsWith("SINGLE") || req.type().startsWith("MULTIPLE")) {
            if (req.options() == null || req.options().isEmpty()) throw new BusinessException("OPTIONS_REQUIRED", "请至少填写两个选项", HttpStatus.BAD_REQUEST);
            if (req.correctAnswers() == null || req.correctAnswers().isEmpty()) throw new BusinessException("ANSWER_REQUIRED", "请选择正确答案", HttpStatus.BAD_REQUEST);
        }
    }

    @SuppressWarnings("unchecked")
    private AdminQuestionView toView(Map<String, Object> row) {
        long id = ((Number) row.get("id")).longValue();
        List<AdminQuestionView.KnowledgePoint> kps = jdbcTemplate.query("""
                select k.id, k.name, k.period from knowledge_points k
                join question_knowledge_points x on x.knowledge_point_id = k.id
                where x.question_id = ? order by k.id
                """, (rs, i) -> new AdminQuestionView.KnowledgePoint(rs.getLong("id"), rs.getString("name"), rs.getString("period")), id);
        Map<String, String> options = JSONUtil.toBean(String.valueOf(row.get("options")), Map.class);
        List<String> answers = JSONUtil.toList(String.valueOf(row.get("correct_answers")), String.class);
        Map<String, Object> stats = jdbcTemplate.queryForMap("""
                with qa as (select a.student_id, a.is_correct from answer_attempts a where a.question_id = ?),
                scores as (select student_id, avg(case when is_correct then 1.0 else 0.0 end) as overall
                           from answer_attempts group by student_id)
                select count(*) as attempt_count,
                       coalesce(avg(case when qa.is_correct then 1.0 else 0.0 end), 0) as correct_rate,
                       corr(case when qa.is_correct then 1.0 else 0.0 end, scores.overall) as discrimination
                from qa join scores on scores.student_id = qa.student_id
                """, id);
        return new AdminQuestionView(id, String.valueOf(row.get("question_type")), String.valueOf(row.get("stem")),
                options, answers, str(row.get("explanation")), str(row.get("material")), str(row.get("source")),
                str(row.get("source_url")), str(row.get("source_site")), str(row.get("license_note")),
                row.get("exam_year") == null ? null : ((Number) row.get("exam_year")).intValue(),
                str(row.get("exam_region")), row.get("duplicate_count") == null ? 1 : ((Number) row.get("duplicate_count")).intValue(),
                str(row.get("knowledge_extension")),
                str(row.get("fingerprint")), str(row.get("review_status")), str(row.get("review_comment")),
                ((Number) row.get("version")).intValue(),
                ((Number) stats.get("attempt_count")).intValue(),
                stats.get("correct_rate") == null ? 0.0 : ((Number) stats.get("correct_rate")).doubleValue(),
                stats.get("discrimination") == null ? null : ((Number) stats.get("discrimination")).doubleValue(),
                ((Number) row.get("difficulty")).intValue(), str(row.get("grade")), String.valueOf(row.get("status")),
                kps, time(row.get("created_at")), time(row.get("updated_at")));
    }

    private String fingerprint(String stem) {
        String normalized = stem == null ? "" : stem.trim().toLowerCase().replaceAll("\\s+", "");
        return DigestUtils.md5DigestAsHex(normalized.getBytes(StandardCharsets.UTF_8));
    }

    private void snapshot(Long id, int version) {
        try {
            Map<String, Object> row = jdbcTemplate.queryForMap("select * from questions where id = ?", id);
            jdbcTemplate.update("insert into question_versions (question_id, version, snapshot) values (?, ?, cast(? as jsonb))",
                    id, version, JSONUtil.toJsonStr(row));
        } catch (Exception ignored) { }
    }

    private String str(Object v) { return v == null ? null : String.valueOf(v); }
    private java.time.OffsetDateTime time(Object v) {
        if (v instanceof java.time.OffsetDateTime t) return t;
        if (v instanceof java.sql.Timestamp t) return t.toInstant().atOffset(java.time.ZoneOffset.ofHours(8));
        return null;
    }
}