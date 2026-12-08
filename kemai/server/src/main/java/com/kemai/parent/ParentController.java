package com.kemai.parent;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.parent.dto.ChildView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/parent")
@RequiredArgsConstructor
public class ParentController {

    private final ParentService parentService;
    private final ReportService reportService;
    private final ReportPdfService reportPdfService;
    private final AssignmentService assignmentService;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;
    private final com.kemai.user.UserService userService;
    private final com.kemai.student.PaperService paperService;

    @GetMapping("/papers")
    public ApiResponse<java.util.List<com.kemai.student.dto.PaperView>> papers() {
        requireParent();
        return ApiResponse.ok(paperService.availableForParent());
    }

    @GetMapping("/knowledge-points")
    public ApiResponse<List<java.util.Map<String, Object>>> knowledgePoints() {
        requireParent();
        return ApiResponse.ok(jdbcTemplate.queryForList("""
                select k.id, k.name, k.period, k.module, count(q.id) as "questionCount"
                from knowledge_points k
                left join question_knowledge_points qkp on qkp.knowledge_point_id = k.id
                left join questions q on q.id = qkp.question_id and q.status = 'PUBLISHED' and not q.is_demo
                where k.status = 'ACTIVE'
                group by k.id, k.name, k.period, k.module
                order by k.id
                """));
    }

    @GetMapping("/children")
    public ApiResponse<List<ChildView>> children() {
        requireParent();
        return ApiResponse.ok(parentService.children(StpUtil.getLoginIdAsLong()));
    }

    @PostMapping("/children/{childId}/report/share")
    public ApiResponse<java.util.Map<String, Object>> shareReport(@PathVariable Long childId) {
        requireParent();
        return ApiResponse.ok("分享链接已生成，7 天内有效", reportService.share(StpUtil.getLoginIdAsLong(), childId));
    }

    @GetMapping("/children/{childId}/report.pdf")
    public org.springframework.http.ResponseEntity<byte[]> reportPdf(@PathVariable Long childId) {
        requireParent();
        byte[] pdf = reportPdfService.render(StpUtil.getLoginIdAsLong(), childId);
        return org.springframework.http.ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=kemai-weekly-report.pdf")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @DeleteMapping("/children/{childId}/report/share")
    public ApiResponse<Void> revokeShare(@PathVariable Long childId) {
        requireParent();
        reportService.revokeShare(StpUtil.getLoginIdAsLong(), childId);
        return ApiResponse.ok("分享链接已撤销", null);
    }

    @GetMapping("/children/{childId}/report")
    public ApiResponse<com.kemai.parent.dto.WeeklyReportView> weeklyReport(@PathVariable Long childId) {
        requireParent();
        return ApiResponse.ok(reportService.getWeeklyReport(StpUtil.getLoginIdAsLong(), childId));
    }

    @GetMapping("/children/{childId}/reports")
    public ApiResponse<java.util.List<com.kemai.parent.dto.WeeklyReportView>> weeklyHistory(@PathVariable Long childId) {
        requireParent();
        return ApiResponse.ok(reportService.history(StpUtil.getLoginIdAsLong(), childId));
    }

    @GetMapping("/settings")
    public ApiResponse<java.util.Map<String, Object>> settings() {
        requireParent();
        Long parentId = StpUtil.getLoginIdAsLong();
        java.util.Map<String, Object> profile = jdbcTemplate.queryForMap(
                "select notification_weekly, notification_channel from parent_profiles where user_id = ?", parentId);
        java.util.List<java.util.Map<String, Object>> children = jdbcTemplate.queryForList("""
                select u.id, u.display_name, u.login_name, c.name as class_name, b.relation
                from parent_student_bindings b join users u on u.id = b.student_id
                left join student_profiles sp on sp.user_id = u.id
                left join classes c on c.id = sp.class_id
                where b.parent_id = ? and b.unbound_at is null order by u.display_name
                """, parentId);
        return ApiResponse.ok(java.util.Map.of("notificationWeekly", profile.get("notification_weekly"),
                "notificationChannel", profile.get("notification_channel"), "children", children));
    }

    @PutMapping("/settings")
    public ApiResponse<Void> updateSettings(@RequestBody java.util.Map<String, Object> body) {
        requireParent();
        Boolean weekly = body.get("notificationWeekly") instanceof Boolean b ? b : true;
        String channel = body.get("notificationChannel") == null ? "WECHAT" : String.valueOf(body.get("notificationChannel"));
        jdbcTemplate.update("update parent_profiles set notification_weekly = ?, notification_channel = ? where user_id = ?",
                weekly, channel, StpUtil.getLoginIdAsLong());
        return ApiResponse.ok("设置已保存", null);
    }

    @PostMapping("/password")
    public ApiResponse<Void> changePassword(@RequestBody com.kemai.parent.dto.ChangePasswordRequest request) {
        requireParent();
        com.kemai.user.User user = userService.findById(StpUtil.getLoginIdAsLong());
        if (request.currentPassword() == null || request.newPassword() == null
                || !cn.hutool.crypto.digest.BCrypt.checkpw(request.currentPassword(), user.getPasswordHash())) {
            throw new com.kemai.common.BusinessException("PASSWORD_WRONG", "当前密码不正确", org.springframework.http.HttpStatus.BAD_REQUEST);
        }
        if (request.newPassword().length() < 8 || request.newPassword().length() > 64) {
            throw new com.kemai.common.BusinessException("PASSWORD_INVALID", "新密码长度需为 8-64 位", org.springframework.http.HttpStatus.BAD_REQUEST);
        }
        userService.updatePassword(user.getId(), cn.hutool.crypto.digest.BCrypt.hashpw(request.newPassword(), cn.hutool.crypto.digest.BCrypt.gensalt()));
        return ApiResponse.ok("密码已修改", null);
    }

    @GetMapping("/assignments")
    public ApiResponse<java.util.List<com.kemai.parent.dto.AssignmentView>> assignments() {
        requireParent();
        return ApiResponse.ok(assignmentService.parentAssignments(StpUtil.getLoginIdAsLong()));
    }

    @PostMapping("/assignments")
    public ApiResponse<com.kemai.parent.dto.AssignmentView> createAssignment(
            @jakarta.validation.Valid @RequestBody com.kemai.parent.dto.CreateAssignmentRequest request) {
        requireParent();
        return ApiResponse.ok("任务已布置", assignmentService.create(StpUtil.getLoginIdAsLong(), request));
    }

    @GetMapping("/notifications")
    public ApiResponse<java.util.List<com.kemai.student.dto.NotificationView>> notifications() {
        requireParent();
        return ApiResponse.ok(assignmentService.notifications(StpUtil.getLoginIdAsLong()));
    }

    @PostMapping("/notifications/{id}/read")
    public ApiResponse<Void> readNotification(@PathVariable Long id) {
        requireParent();
        assignmentService.markRead(StpUtil.getLoginIdAsLong(), id);
        return ApiResponse.ok("已读", null);
    }

    private void requireParent() {
        if (!StpUtil.hasRole("PARENT")) {
            throw new BusinessException("FORBIDDEN", "需要家长权限", HttpStatus.FORBIDDEN);
        }
    }
}