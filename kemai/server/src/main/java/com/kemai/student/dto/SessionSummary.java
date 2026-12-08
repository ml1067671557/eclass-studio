package com.kemai.student.dto;

import java.util.List;
import java.util.Map;

public record SessionSummary(
        Long sessionId,
        int total,
        int answered,
        int correct,
        int accuracy,
        boolean completed,
        List<ReviewItem> review,
        int score,
        int maxScore,
        int unanswered,
        List<KnowledgeStat> knowledgePoints
) {
    public record ReviewItem(
            Long questionId,
            int position,
            String type,
            String stem,
            Map<String, String> options,
            List<String> selected,
            List<String> correctAnswers,
            String explanation,
            boolean correct,
            String knowledgePoint
    ) {
    }

    public record KnowledgeStat(String name, int questionCount, int correctCount, int accuracy) {
    }
}