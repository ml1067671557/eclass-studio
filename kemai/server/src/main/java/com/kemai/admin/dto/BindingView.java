package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record BindingView(
        Long id,
        Long parentId,
        String parentName,
        Long studentId,
        String studentName,
        String relation,
        OffsetDateTime boundAt,
        OffsetDateTime unboundAt
) {
}