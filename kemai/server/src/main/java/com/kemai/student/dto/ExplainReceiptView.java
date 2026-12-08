package com.kemai.student.dto;

import java.time.OffsetDateTime;

public record ExplainReceiptView(
        Long id,
        Long questionId,
        String stem,
        String content,
        int durationSeconds,
        OffsetDateTime createdAt
) {
}