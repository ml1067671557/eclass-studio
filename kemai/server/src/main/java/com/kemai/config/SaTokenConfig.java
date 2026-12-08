package com.kemai.config;

import cn.dev33.satoken.interceptor.SaInterceptor;
import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.BusinessException;
import com.kemai.user.User;
import com.kemai.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class SaTokenConfig implements WebMvcConfigurer {

    private final UserService userService;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new SaInterceptor(handle -> {
                    StpUtil.checkLogin();
                    Long userId = StpUtil.getLoginIdAsLong();
                    User user = userService.findById(userId);
                    if (user == null || "DISABLED".equals(user.getStatus()) || "ARCHIVED".equals(user.getStatus())) {
                        StpUtil.logout();
                        throw new BusinessException("ACCOUNT_DISABLED", "账号不可用，请联系管理员", HttpStatus.FORBIDDEN);
                    }
                }))
                .addPathPatterns("/api/**")
                .excludePathPatterns(
                        "/api/v1/auth/login",
                        "/api/v1/auth/health",
                        "/api/v1/public/**",
                        "/api/v1/files/public/**"
                );
    }
}