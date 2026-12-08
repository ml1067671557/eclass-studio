package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.admin.dto.BindingRequest;
import com.kemai.admin.dto.BindingView;
import com.kemai.admin.dto.ClassView;
import com.kemai.admin.dto.CreateUserRequest;
import com.kemai.admin.dto.PageResponse;
import com.kemai.admin.dto.ResetPasswordRequest;
import com.kemai.admin.dto.UserView;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminAccountController {

    private final AdminAccountService accountService;

    @GetMapping("/users")
    public ApiResponse<PageResponse<UserView>> listUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "1") long page,
            @RequestParam(defaultValue = "20") long pageSize) {
        requireAdmin();
        return ApiResponse.ok(accountService.listUsers(role, status, q, page, pageSize));
    }

    @GetMapping("/users/{id}")
    public ApiResponse<UserView> getUser(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok(accountService.getUser(id));
    }

    @PostMapping("/users")
    public ApiResponse<UserView> createUser(@Valid @RequestBody CreateUserRequest request) {
        requireAdmin();
        return ApiResponse.ok("账号已创建", accountService.createUser(request));
    }

    @PostMapping("/users/batch")
    public ApiResponse<java.util.List<com.kemai.admin.dto.BatchCredentialView>> batchCreate(
            @RequestBody com.kemai.admin.dto.BatchCreateUsersRequest request) {
        requireAdmin();
        return ApiResponse.ok("批量账号已创建", accountService.batchCreate(request));
    }

    @PostMapping("/users/batch-renew")
    public ApiResponse<Integer> batchRenew(@RequestBody com.kemai.admin.dto.BatchRenewUsersRequest request) {
        requireAdmin();
        return ApiResponse.ok("账号已续期", accountService.batchRenew(request));
    }

    @PostMapping("/users/{id}/disable")
    public ApiResponse<UserView> disable(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok("账号已停用", accountService.disableUser(id));
    }

    @PostMapping("/users/{id}/enable")
    public ApiResponse<UserView> enable(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok("账号已恢复", accountService.enableUser(id));
    }

    @PostMapping("/users/{id}/archive")
    public ApiResponse<UserView> archive(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok("学生已归档", accountService.archiveUser(id));
    }

    @PostMapping("/users/{id}/unarchive")
    public ApiResponse<UserView> unarchive(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok("学生已恢复", accountService.unarchiveUser(id));
    }

    @PostMapping("/users/{id}/settings")
    public ApiResponse<UserView> updateSettings(@PathVariable Long id,
                                                @RequestBody com.kemai.admin.dto.UserSettingsRequest request) {
        requireAdmin();
        return ApiResponse.ok("账号设置已更新", accountService.updateSettings(id, request));
    }

    @PostMapping("/users/{id}/reset-password")
    public ApiResponse<Void> resetPassword(@PathVariable Long id, @Valid @RequestBody ResetPasswordRequest request) {
        requireAdmin();
        accountService.resetPassword(id, request.newPassword());
        return ApiResponse.ok("密码已重置", null);
    }

    @GetMapping("/bindings")
    public ApiResponse<List<BindingView>> bindings() {
        requireAdmin();
        return ApiResponse.ok(accountService.listBindings());
    }

    @PostMapping("/bindings")
    public ApiResponse<BindingView> createBinding(@Valid @RequestBody BindingRequest request) {
        requireAdmin();
        return ApiResponse.ok("绑定成功", accountService.createBinding(request));
    }

    @DeleteMapping("/bindings/{id}")
    public ApiResponse<Void> unbind(@PathVariable Long id,
                                    @RequestParam(required = false) String reason) {
        requireAdmin();
        accountService.unbind(id, reason);
        return ApiResponse.ok("已解除绑定", null);
    }

    @GetMapping("/classes")
    public ApiResponse<List<ClassView>> classes() {
        requireAdmin();
        return ApiResponse.ok(accountService.listClasses());
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) {
            throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
        }
    }
}