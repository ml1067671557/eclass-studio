package com.kemai.student.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

public record WrongItemView(
        Long id,
        Long questionId,
        String stem,
        String type,
        int wrongCount,
        String mastery,
        OffsetDateTime lastWrongAt,
        String selected,
        List<String> correctAnswers,
        String explanation,
        Map<String, String> options,
        String knowledgePoint,
        String cause
) {
}