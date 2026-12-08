package com.kemai.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "请输入登录账号") String loginName,
        @NotBlank(message = "请输入密码") @Size(min = 6, max = 64, message = "密码长度不正确") String password
) {
}