package com.kemai.student.dto;

public record LeaderboardEntryView(
        int rank,
        String displayName,
        int value,
        boolean me
) {
}