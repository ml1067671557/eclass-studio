package com.kemai.parent.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record WeeklyGoalView(
        Long id,
        Long studentId,
        String studentName,
        Long parentId,
        String parentName,
        LocalDate weekStart,
        int targetQuestions,
        int actualQuestions,
        int accuracy,
        String focusNote,
        String status,
        OffsetDateTime createdAt
) {
}