package com.kemai.student.dto;

import java.util.List;

public record StudentSearchView(
        List<QuestionHit> questions,
        List<KnowledgeHit> knowledgePoints
) {
    public record QuestionHit(Long id, String type, String stem, String knowledgePoint) {
    }

    public record KnowledgeHit(Long id, String name, String period, String description) {
    }
}