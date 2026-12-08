package com.kemai.auth;

import cn.dev33.satoken.stp.StpUtil;
import cn.hutool.crypto.digest.BCrypt;
import com.kemai.common.BusinessException;
import com.kemai.user.User;
import com.kemai.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserService userService;

    public LoginResponse login(String loginName, String password) {
        User user = userService.findByLoginName(loginName == null ? "" : loginName.trim());
        if (user == null || !BCrypt.checkpw(password, user.getPasswordHash())) {
            throw new BusinessException("LOGIN_FAILED", "账号或密码错误", HttpStatus.UNAUTHORIZED);
        }
        if ("ARCHIVED".equals(user.getStatus())) {
            throw new BusinessException("ACCOUNT_ARCHIVED", "账号已归档，请联系管理员", HttpStatus.FORBIDDEN);
        }
        if ("DISABLED".equals(user.getStatus())) {
            throw new BusinessException("ACCOUNT_DISABLED", "账号已停用，请联系管理员", HttpStatus.FORBIDDEN);
        }
        if (user.getExpireAt() != null && user.getExpireAt().isBefore(java.time.OffsetDateTime.now())) {
            throw new BusinessException("ACCOUNT_EXPIRED", "账号已到期，请联系管理员", HttpStatus.FORBIDDEN);
        }
        if ("PENDING".equals(user.getStatus())) {
            userService.activate(user.getId());
        }
        if (user.getMaxDevices() != null && user.getMaxDevices() <= 1) {
            StpUtil.kickout(user.getId());
        }
        StpUtil.login(user.getId());
        userService.touchLastLogin(user.getId());
        return new LoginResponse(LoginResponse.UserSummary.from(user));
    }

    public LoginResponse.UserSummary currentUser() {
        Long userId = StpUtil.getLoginIdAsLong();
        User user = userService.findById(userId);
        if (user == null) {
            throw new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND);
        }
        return LoginResponse.UserSummary.from(user);
    }

    public void logout() {
        StpUtil.logout();
    }
}