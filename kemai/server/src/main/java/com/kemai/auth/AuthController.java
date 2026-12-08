package com.kemai.auth;

import cn.dev33.satoken.SaManager;
import cn.dev33.satoken.context.SaHolder;
import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request.loginName(), request.password());
        String tokenName = SaManager.getConfig().getTokenName();
        String cookie = tokenName + "=" + StpUtil.getTokenValue()
                + "; Path=/; HttpOnly; SameSite=Lax";
        SaHolder.getResponse().setHeader("Set-Cookie", cookie);
        return ApiResponse.ok("登录成功", response);
    }

    @GetMapping("/health")
    public ApiResponse<java.util.Map<String, String>> health() {
        return ApiResponse.ok(java.util.Map.of("status", "UP", "app", "kemai-server"));
    }

    @GetMapping("/me")
    public ApiResponse<LoginResponse.UserSummary> me() {
        return ApiResponse.ok(authService.currentUser());
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout() {
        authService.logout();
        SaHolder.getResponse().setHeader("Set-Cookie",
                SaManager.getConfig().getTokenName() + "=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
        return ApiResponse.ok("已退出", null);
    }
}