package com.kemai.student.dto;

public record ExamSettingsView(
        int questionCount,
        int durationMinutes,
        int passScore
) {
}