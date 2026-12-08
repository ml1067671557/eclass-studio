package com.kemai.student.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record AnswerRecordView(
        Long id,
        Long questionId,
        String stem,
        String type,
        List<String> selected,
        List<String> correctAnswers,
        boolean correct,
        OffsetDateTime createdAt
) {
}