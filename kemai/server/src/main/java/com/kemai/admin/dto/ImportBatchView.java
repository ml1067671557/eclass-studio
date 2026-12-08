package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record ImportBatchView(
        Long id,
        String fileName,
        int totalRows,
        int importedRows,
        int failedRows,
        String status,
        OffsetDateTime createdAt
) {
}