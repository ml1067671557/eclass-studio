package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record BatchCreateUsersRequest(
        String role,
        String prefix,
        Integer count,
        String password,
        Long classId,
        OffsetDateTime expireAt
) {
}
