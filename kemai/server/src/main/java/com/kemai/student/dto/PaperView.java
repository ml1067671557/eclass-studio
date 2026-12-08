package com.kemai.student.dto;

public record PaperView(
        Long id,
        String title,
        String subject,
        String grade,
        String description,
        int durationMinutes,
        int totalScore,
        int passScore,
        int questionCount,
        int bestScore
) {
}