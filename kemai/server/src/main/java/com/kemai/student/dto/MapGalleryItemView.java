package com.kemai.student.dto;

public record MapGalleryItemView(
        Long id,
        String name,
        String period,
        String description,
        Long imageFileId,
        int nodeCount
) {
}