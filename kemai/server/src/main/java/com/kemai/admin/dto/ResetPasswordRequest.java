package com.kemai.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank(message = "请填写新密码")
        @Size(min = 8, max = 64, message = "密码至少 8 位")
        String newPassword
) {
}