package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.audit.AuditService;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/classes")
@RequiredArgsConstructor
public class AdminClassController {

    private final JdbcTemplate jdbcTemplate;
    private final AuditService auditService;

    @PostMapping
    public ApiResponse<Map<String, Object>> create(@RequestBody Map<String, String> body) {
        requireAdmin();
        String name = body.getOrDefault("name", "").trim();
        String grade = body.getOrDefault("grade", "").trim();
        if (name.isBlank()) throw new BusinessException("CLASS_NAME_REQUIRED", "请填写班级名称", HttpStatus.BAD_REQUEST);
        Long count = jdbcTemplate.queryForObject("select count(*) from classes where lower(name) = lower(?)", Long.class, name);
        if (count != null && count > 0) throw new BusinessException("CLASS_EXISTS", "班级名称已存在", HttpStatus.CONFLICT);
        jdbcTemplate.update("insert into classes (name, grade) values (?, ?)", name, grade.isBlank() ? null : grade);
        Map<String, Object> created = jdbcTemplate.queryForMap("select id, name, grade from classes where lower(name) = lower(?)", name);
        auditService.record("CREATE_CLASS", "CLASS", ((Number) created.get("id")).longValue(), null, created, null);
        return ApiResponse.ok("班级已创建", created);
    }

    @PostMapping("/{id}/students")
    public ApiResponse<Void> assignStudents(@PathVariable Long id, @RequestBody Map<String, List<Long>> body) {
        requireAdmin();
        List<Long> ids = body.getOrDefault("studentIds", List.of());
        if (ids.isEmpty()) {
            jdbcTemplate.update("update student_profiles set class_id = null where class_id = ?", id);
        } else {
            String placeholders = String.join(",", java.util.Collections.nCopies(ids.size(), "?"));
            List<Object> args = new ArrayList<>();
            args.add(id); args.addAll(ids);
            jdbcTemplate.update("update student_profiles set class_id = null where class_id = ? and user_id not in (" + placeholders + ")", args.toArray());
        }
        for (Long studentId : ids) {
            jdbcTemplate.update("""
                    insert into student_profiles (user_id, class_id) values (?, ?)
                    on conflict (user_id) do update set class_id = excluded.class_id, updated_at = now()
                    """, studentId, id);
        }
        auditService.record("ASSIGN_CLASS_STUDENTS", "CLASS", id, null, Map.of("studentIds", ids), null);
        return ApiResponse.ok("学生已调整", null);
    }

    @PostMapping("/{id}/graduate")
    public ApiResponse<Void> graduate(@PathVariable Long id) {
        requireAdmin();
        jdbcTemplate.update("update classes set status = 'ARCHIVED', updated_at = now() where id = ?", id);
        jdbcTemplate.update("""
                update student_profiles set graduation_year = extract(year from now())::int, updated_at = now()
                where class_id = ?
                """, id);
        auditService.record("GRADUATE_CLASS", "CLASS", id, null, Map.of("graduationYear", java.time.Year.now().getValue()), null);
        return ApiResponse.ok("班级已标记毕业", null);
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}