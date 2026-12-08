package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record BatchCredentialView(
        Long id,
        String displayName,
        String loginName,
        String password,
        OffsetDateTime expireAt
) {
}
