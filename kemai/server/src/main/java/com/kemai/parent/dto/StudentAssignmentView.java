package com.kemai.parent.dto;

import java.time.OffsetDateTime;

public record StudentAssignmentView(
        Long id,
        String title,
        Integer questionCount,
        OffsetDateTime dueAt,
        String status,
        int progress,
        Long paperId,
        String paperTitle
) {
}