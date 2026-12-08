package com.kemai.parent.dto;

import java.util.List;
import java.util.Map;

public record WorksheetQuestion(
        Long id,
        String type,
        String stem,
        String material,
        Map<String, String> options,
        List<String> correctAnswers,
        String explanation
) {
}