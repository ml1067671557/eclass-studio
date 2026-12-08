package com.kemai.parent.dto;

import java.time.OffsetDateTime;

public record ChildView(
        Long id,
        String displayName,
        String loginName,
        String className,
        String status,
        String relation,
        OffsetDateTime boundAt
) {
}