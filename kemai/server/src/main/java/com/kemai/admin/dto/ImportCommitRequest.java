package com.kemai.admin.dto;

import java.util.List;

public record ImportCommitRequest(
        String fileName,
        List<QuestionImportRow> rows
) {
}