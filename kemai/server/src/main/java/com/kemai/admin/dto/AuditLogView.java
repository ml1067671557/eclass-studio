package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record AuditLogView(
        Long id,
        String actorName,
        String actorRole,
        String action,
        String targetType,
        Long targetId,
        String reason,
        OffsetDateTime createdAt
) {
}