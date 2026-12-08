package com.kemai.student.dto;

import java.time.OffsetDateTime;

public record PracticeHistoryView(
        Long id,
        String mode,
        String status,
        int total,
        int correct,
        int answered,
        OffsetDateTime startedAt,
        OffsetDateTime completedAt
) {
}