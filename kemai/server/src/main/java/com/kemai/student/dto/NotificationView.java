package com.kemai.student.dto;

import java.time.OffsetDateTime;

public record NotificationView(
        Long id,
        String type,
        String title,
        String body,
        OffsetDateTime readAt,
        OffsetDateTime createdAt
) {
}