package com.kemai.student.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record PracticeStartRequest(
        String mode,
        @Min(value = 1, message = "至少 1 题")
        @Max(value = 20, message = "一次最多 20 题")
        Integer count,
        Long knowledgePointId,
        @Min(value = 1, message = "考试时长至少 1 分钟")
        @Max(value = 120, message = "考试时长最多 120 分钟")
        Integer durationMinutes,
        Long questionId,
        Long assignmentId,
        Boolean onlyPracticed,
        String block
) {
}