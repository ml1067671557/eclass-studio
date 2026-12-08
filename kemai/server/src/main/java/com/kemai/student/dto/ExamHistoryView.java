package com.kemai.student.dto;

import java.time.OffsetDateTime;

public record ExamHistoryView(
        Long id,
        String paperTitle,
        int total,
        int score,
        int maxScore,
        int accuracy,
        OffsetDateTime completedAt
) {
}