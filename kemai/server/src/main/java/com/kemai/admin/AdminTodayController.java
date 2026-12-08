package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminTodayController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/today")
    public ApiResponse<Map<String, Object>> today() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
        Long pending = jdbcTemplate.queryForObject("select count(*) from questions where review_status in ('DRAFT', 'PENDING')", Long.class);
        Long unbound = jdbcTemplate.queryForObject("""
                select count(*) from users u where u.role = 'STUDENT' and u.status = 'ACTIVE'
                  and not exists (select 1 from parent_student_bindings b where b.student_id = u.id and b.unbound_at is null)
                """, Long.class);
        Long overdue = jdbcTemplate.queryForObject("""
                select count(*) from assignment_targets t join assignments a on a.id = t.assignment_id
                where a.due_at < now() and t.status in ('ASSIGNED', 'IN_PROGRESS')
                """, Long.class);
        Long disabled = jdbcTemplate.queryForObject("select count(*) from users where status = 'DISABLED'", Long.class);
        List<Map<String, Object>> items = List.of(
                Map.of("key", "review", "label", "待审题目", "count", pending == null ? 0 : pending, "route", "/admin/review", "severity", "coral"),
                Map.of("key", "unbound", "label", "未绑定家长的学生", "count", unbound == null ? 0 : unbound, "route", "/admin/users", "severity", "amber"),
                Map.of("key", "overdue", "label", "到期未完成任务", "count", overdue == null ? 0 : overdue, "route", "/admin/classes", "severity", "red"),
                Map.of("key", "disabled", "label", "停用账号", "count", disabled == null ? 0 : disabled, "route", "/admin/users", "severity", "muted")
        );
        return ApiResponse.ok(Map.of("items", items));
    }
}