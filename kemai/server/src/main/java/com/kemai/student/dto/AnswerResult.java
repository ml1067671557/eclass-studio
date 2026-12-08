package com.kemai.student.dto;

import java.util.List;

public record AnswerResult(
        boolean correct,
        List<String> correctAnswers,
        String explanation,
        String cause,
        String knowledgeExtension,
        Integer examYear,
        String examRegion,
        Integer duplicateCount
) {
}