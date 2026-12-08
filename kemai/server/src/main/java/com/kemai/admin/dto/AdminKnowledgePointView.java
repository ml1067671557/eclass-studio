package com.kemai.admin.dto;

public record AdminKnowledgePointView(
        Long id,
        String name,
        String period,
        String module,
        String description
) {
}