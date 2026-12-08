package com.kemai.admin.dto;

import java.util.List;

public record ImportPreviewView(
        int total,
        int valid,
        int invalid,
        int duplicates,
        List<Row> rows,
        List<Error> errors
) {
    public record Row(int rowNumber, String status, String message, QuestionImportRow data) {
    }

    public record Error(int rowNumber, String message) {
    }
}