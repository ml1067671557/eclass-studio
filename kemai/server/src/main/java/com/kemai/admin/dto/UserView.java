package com.kemai.admin.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record UserView(
        Long id,
        String loginName,
        String displayName,
        String role,
        String status,
        String className,
        List<String> relatedNames,
        OffsetDateTime lastLoginAt,
        OffsetDateTime expireAt,
        Integer maxDevices,
        Integer studyMinutesToday,
        Integer studyMinutesTotal,
        OffsetDateTime createdAt
) {
}