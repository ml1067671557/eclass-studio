package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import cn.hutool.json.JSONUtil;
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
@RequestMapping("/api/v1/admin/questions")
@RequiredArgsConstructor
public class MaterialSetController {

    private final JdbcTemplate jdbcTemplate;

    @PostMapping("/material-set")
    public ApiResponse<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
        String material = body.get("material") == null ? "" : String.valueOf(body.get("material")).trim();
        String title = body.get("title") == null ? "" : String.valueOf(body.get("title")).trim();
        if (material.length() < 10 || title.isBlank()) {
            throw new BusinessException("MATERIAL_REQUIRED", "请填写材料正文和题组标题", HttpStatus.BAD_REQUEST);
        }
        if (!(body.get("children") instanceof List<?> children) || children.isEmpty()) {
            throw new BusinessException("CHILDREN_REQUIRED", "至少添加一道材料子题", HttpStatus.BAD_REQUEST);
        }
        long parentId = insertQuestion("MATERIAL", title, Map.of(), List.of(), material, null, body);
        int count = 0;
        for (Object value : children) {
            if (!(value instanceof Map<?, ?> child)) continue;
            String stem = child.get("stem") == null ? "" : String.valueOf(child.get("stem")).trim();
            if (stem.isBlank()) continue;
            Map<String, String> options = child.get("options") instanceof Map<?, ?> map
                    ? map.entrySet().stream().collect(java.util.stream.Collectors.toMap(e -> String.valueOf(e.getKey()), e -> String.valueOf(e.getValue())))
                    : Map.of("A", "正确", "B", "错误");
            List<String> correct = child.get("correctAnswers") instanceof List<?> list
                    ? list.stream().map(String::valueOf).toList() : List.of("A");
            String explanation = child.get("explanation") == null ? "" : String.valueOf(child.get("explanation"));
            insertQuestion("SINGLE_CHOICE", stem, options, correct, null, parentId, body);
            count++;
        }
        if (count == 0) throw new BusinessException("CHILDREN_REQUIRED", "至少填写一道完整子题", HttpStatus.BAD_REQUEST);
        return ApiResponse.ok(Map.of("parentId", parentId, "childCount", count));
    }

    private long insertQuestion(String type, String stem, Map<String, String> options, List<String> correct,
                                String material, Long parentQuestionId, Map<String, Object> body) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into questions
                        (question_type, stem, options, correct_answers, explanation, material, source, source_site,
                         difficulty, grade, status, review_status, parent_question_id)
                    values (?, ?, cast(? as jsonb), cast(? as jsonb), ?, ?, 'MATERIAL-SET', '课脉材料题组',
                            ?, ?, 'PUBLISHED', 'PENDING', ?)
                    """, new String[]{"id"});
            ps.setString(1, type);
            ps.setString(2, stem);
            ps.setString(3, JSONUtil.toJsonStr(options));
            ps.setString(4, JSONUtil.toJsonStr(correct));
            ps.setString(5, body.get("explanation") == null ? "" : String.valueOf(body.get("explanation")));
            ps.setString(6, material);
            ps.setInt(7, body.get("difficulty") == null ? 3 : ((Number) body.get("difficulty")).intValue());
            ps.setString(8, body.get("grade") == null ? "七年级" : String.valueOf(body.get("grade")));
            if (parentQuestionId == null) ps.setObject(9, null); else ps.setLong(9, parentQuestionId);
            return ps;
        }, keyHolder);
        long id = keyHolder.getKey().longValue();
        if (body.get("knowledgePointIds") instanceof List<?> kps) {
            for (Object kp : kps) {
                jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (?, ?) on conflict do nothing",
                        id, ((Number) kp).longValue());
            }
        }
        return id;
    }
}