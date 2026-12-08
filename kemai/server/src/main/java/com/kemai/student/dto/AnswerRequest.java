package com.kemai.student.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record AnswerRequest(
        @NotNull(message = "缺少题目")
        Long questionId,
        @NotEmpty(message = "请选择答案")
        List<String> selectedAnswers,
        Integer durationSeconds
) {
}