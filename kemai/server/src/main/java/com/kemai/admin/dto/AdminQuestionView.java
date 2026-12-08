package com.kemai.admin.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

public record AdminQuestionView(
        Long id,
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
        String fingerprint,
        String reviewStatus,
        String reviewComment,
        Integer version,
        Integer attemptCount,
        Double correctRate,
        Double discrimination,
        Integer difficulty,
        String grade,
        String status,
        List<KnowledgePoint> knowledgePoints,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public record KnowledgePoint(Long id, String name, String period) {
    }
}