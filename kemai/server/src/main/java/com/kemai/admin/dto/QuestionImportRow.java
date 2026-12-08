package com.kemai.admin.dto;

import java.util.List;
import java.util.Map;

public record QuestionImportRow(
        String type,
        String stem,
        Map<String, String> options,
        List<String> correctAnswers,
        String explanation,
        String material,
        String source,
        Integer difficulty,
        String grade,
        List<Long> knowledgePointIds,
        String sourceUrl,
        String sourceSite,
        String licenseNote,
        Integer examYear,
        String examRegion,
        Integer duplicateCount,
        String knowledgeExtension
) {
    public QuestionImportRow(String type, String stem, Map<String, String> options, List<String> correctAnswers,
                             String explanation, String material, String source, Integer difficulty,
                             String grade, List<Long> knowledgePointIds) {
        this(type, stem, options, correctAnswers, explanation, material, source, difficulty, grade,
                knowledgePointIds, null, null, null, null, null, 1, null);
    }

    public QuestionImportRow(String type, String stem, Map<String, String> options, List<String> correctAnswers,
                             String explanation, String material, String source, Integer difficulty,
                             String grade, List<Long> knowledgePointIds, String sourceUrl, String sourceSite,
                             String licenseNote) {
        this(type, stem, options, correctAnswers, explanation, material, source, difficulty, grade,
                knowledgePointIds, sourceUrl, sourceSite, licenseNote, null, null, 1, null);
    }
}