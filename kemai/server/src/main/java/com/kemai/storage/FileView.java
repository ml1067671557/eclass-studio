package com.kemai.storage;

import java.time.OffsetDateTime;

public record FileView(
        Long id,
        String originalName,
        String contentType,
        Long sizeBytes,
        OffsetDateTime createdAt,
        String url
) {
}