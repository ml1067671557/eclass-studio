package com.kemai.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record BindingRequest(
        @NotNull(message = "请选择家长") Long parentId,
        @NotNull(message = "请选择孩子") Long studentId,
        @NotBlank(message = "请选择关系")
        @Pattern(regexp = "MOTHER|FATHER|GUARDIAN", message = "关系只能是 MOTHER/FATHER/GUARDIAN")
        String relation
) {
}