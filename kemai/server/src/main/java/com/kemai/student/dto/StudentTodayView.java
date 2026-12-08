package com.kemai.student.dto;

import java.util.List;
import java.util.Map;

public record StudentTodayView(
        String displayName,
        String date,
        int attempts,
        int correct,
        int accuracy,
        int wrong,
        List<QuestionCard> questions,
        Map<String, Integer> planBlocks
) {
    public record QuestionCard(
            Long id,
            String type,
            String stem,
            String material,
            Map<String, String> options,
            List<Long> imageFileIds,
            Map<String, List<Long>> optionImageIds
    ) {
    }
}