package com.kemai.admin.dto;

import java.time.OffsetDateTime;

public record QuestionVersionView(Long id, Integer version, Long editorId, OffsetDateTime createdAt) {
}