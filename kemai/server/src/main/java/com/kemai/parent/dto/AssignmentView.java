package com.kemai.parent.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record AssignmentView(
        Long id,
        String title,
        Integer questionCount,
        OffsetDateTime dueAt,
        String status,
        OffsetDateTime createdAt,
        List<Target> targets
) {
    public record Target(Long studentId, String studentName, String status, int progress) {
    }
}