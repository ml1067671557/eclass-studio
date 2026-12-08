package com.kemai.parent.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record CreateAssignmentRequest(
        String title,
        Long knowledgePointId,
        Integer questionCount,
        OffsetDateTime dueAt,
        List<Long> studentIds,
        Long paperId
) {
}