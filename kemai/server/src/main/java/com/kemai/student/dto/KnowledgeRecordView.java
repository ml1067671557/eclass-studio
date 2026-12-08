package com.kemai.student.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record KnowledgeRecordView(
        Long id,
        String name,
        String period,
        String module,
        int attempts,
        int correct,
        int wrong,
        int correctRate,
        OffsetDateTime lastPracticedAt
) {
}