package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record UserSettingsRequest(
        OffsetDateTime expireAt,
        Integer maxDevices
) {
}