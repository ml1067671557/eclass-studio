package com.kemai.student.dto;

import java.util.List;

public record MapView(
        Long id,
        String name,
        String period,
        String description,
        Long imageFileId,
        Long sourceFileId,
        String sourceUrl,
        Integer sourcePage,
        List<Node> nodes
) {
    public record Node(Long id, String name, double x, double y, String description, String source, Long questionId) {
    }
}