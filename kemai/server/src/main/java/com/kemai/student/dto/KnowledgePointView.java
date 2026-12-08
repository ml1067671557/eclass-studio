package com.kemai.student.dto;

public record KnowledgePointView(
        Long id,
        String name,
        String period,
        String module,
        int questionCount
) {
}