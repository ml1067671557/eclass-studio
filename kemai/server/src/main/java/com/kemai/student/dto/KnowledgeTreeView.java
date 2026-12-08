package com.kemai.student.dto;

import java.util.List;

public record KnowledgeTreeView(
        List<EraGroup> eras
) {
    public record EraGroup(String era, int questionCount, List<ModuleGroup> modules) {
    }
    public record ModuleGroup(String module, int questionCount, List<Node> points) {
    }
    public record Node(Long id, String name, String period, int questionCount,
                       int attempts, int accuracy, String lastPracticedAt) {
    }
}