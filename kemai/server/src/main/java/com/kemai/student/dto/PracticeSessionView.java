package com.kemai.student.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record PracticeSessionView(
        Long sessionId,
        String mode,
        int total,
        OffsetDateTime deadlineAt,
        int examDurationSeconds,
        int answeredCount,
        List<QuestionCard> questions,
        Long paperId,
        String paperTitle,
        int totalScore,
        int passScore
) {
    public record QuestionCard(
            Long id,
            String type,
            String stem,
            String material,
            java.util.Map<String, String> options,
            java.util.List<Long> imageFileIds,
            java.util.Map<String, java.util.List<Long>> optionImageIds
    ) {
    }
}