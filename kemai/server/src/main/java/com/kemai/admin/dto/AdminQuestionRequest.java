package com.kemai.admin.dto;

import java.util.List;
import java.util.Map;

public record AdminQuestionRequest(
        String type,
        String stem,
        Map<String, String> options,
        List<String> correctAnswers,
        String explanation,
        String material,
        String source,
        String sourceUrl,
        String sourceSite,
        String licenseNote,
        Integer examYear,
        String examRegion,
        Integer duplicateCount,
        String knowledgeExtension,
        String reviewStatus,
        String reviewComment,
        Integer difficulty,
        String grade,
        String status,
        List<Long> knowledgePointIds
) {
}