package com.kemai.student.dto;

public record RecommendationView(
        Long knowledgePointId,
        String knowledgePointName,
        int wrongCount,
        String reason
) {
}