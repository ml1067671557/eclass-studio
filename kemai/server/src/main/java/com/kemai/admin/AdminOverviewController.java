package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.admin.dto.AuditLogView;
import com.kemai.admin.dto.ClassOverviewView;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.parent.AssignmentScheduler;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminOverviewController {

    private final JdbcTemplate jdbcTemplate;
    private final AssignmentScheduler assignmentScheduler;

    @GetMapping("/classes/overview")
    public ApiResponse<List<ClassOverviewView>> classOverview() {
        requireAdmin();
        return ApiResponse.ok(jdbcTemplate.query("""
                select c.id, c.name, c.grade,
                       (select count(*) from student_profiles sp where sp.class_id = c.id) as student_count,
                       (select count(distinct a.student_id) from answer_attempts a
                        join student_profiles sp on sp.user_id = a.student_id
                        where sp.class_id = c.id and a.created_at >= now() - interval '7 days') as active_students,
                       (select coalesce(round(avg(case when a.is_correct then 100.0 else 0 end)), 0)
                        from answer_attempts a join student_profiles sp on sp.user_id = a.student_id
                        where sp.class_id = c.id) as accuracy,
                       (select coalesce(round(avg(case when a.is_correct then 100.0 else 0 end)), 0)
                        from answer_attempts a join student_profiles sp on sp.user_id = a.student_id
                        where sp.class_id = c.id) as mastery
                from classes c order by c.id
                """, (rs, i) -> new ClassOverviewView(rs.getLong("id"), rs.getString("name"),
                rs.getString("grade"), rs.getInt("student_count"), rs.getInt("active_students"), rs.getInt("accuracy"), rs.getInt("mastery"))));
    }

    @GetMapping("/audit-logs")
    public ApiResponse<Map<String, Object>> auditLogs(@RequestParam(required = false) String q,
                                                      @RequestParam(defaultValue = "1") int page,
                                                      @RequestParam(defaultValue = "30") int size) {
        requireAdmin();
        int limit = Math.min(100, Math.max(1, size));
        int offset = Math.max(0, (Math.max(1, page) - 1) * limit);
        String where = "";
        List<Object> args = new ArrayList<>();
        if (q != null && !q.isBlank()) {
            where = " where (a.action ilike ? or a.target_type ilike ? or u.display_name ilike ?)";
            args.add("%" + q.trim() + "%"); args.add("%" + q.trim() + "%"); args.add("%" + q.trim() + "%");
        }
        Long total = jdbcTemplate.queryForObject("select count(*) from audit_logs a left join users u on u.id = a.actor_user_id" + where,
                Long.class, args.toArray());
        List<Object> pageArgs = new ArrayList<>(args); pageArgs.add(limit); pageArgs.add(offset);
        List<AuditLogView> items = jdbcTemplate.query("""
                select a.id, u.display_name as actor_name, a.actor_role, a.action, a.target_type, a.target_id,
                       a.reason, a.created_at
                from audit_logs a left join users u on u.id = a.actor_user_id
                """ + where + " order by a.id desc limit ? offset ?", (rs, i) -> new AuditLogView(
                rs.getLong("id"), rs.getString("actor_name"), rs.getString("actor_role"),
                rs.getString("action"), rs.getString("target_type"),
                rs.getObject("target_id") == null ? null : rs.getLong("target_id"),
                rs.getString("reason"), rs.getObject("created_at", java.time.OffsetDateTime.class)),
                pageArgs.toArray());
        return ApiResponse.ok(Map.of("items", items, "total", total == null ? 0 : total, "page", Math.max(1, page), "size", limit));
    }

    @PostMapping("/assignments/reminders/run")
    public ApiResponse<Void> runReminders() {
        requireAdmin();
        assignmentScheduler.runNow();
        return ApiResponse.ok("提醒检查已执行", null);
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}