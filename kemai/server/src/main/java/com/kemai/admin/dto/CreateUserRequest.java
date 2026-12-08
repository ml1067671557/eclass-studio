package com.kemai.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank(message = "请选择账号角色")
        @Pattern(regexp = "STUDENT|PARENT", message = "角色只能是 STUDENT 或 PARENT")
        String role,
        @NotBlank(message = "请填写姓名")
        @Size(max = 64, message = "姓名过长")
        String displayName,
        @NotBlank(message = "请填写登录账号")
        @Size(max = 64, message = "登录账号过长")
        String loginName,
        @NotBlank(message = "请填写初始密码")
        @Size(min = 8, max = 64, message = "密码至少 8 位")
        String password,
        Long classId,
        java.time.OffsetDateTime expireAt,
        Integer maxDevices
) {
}