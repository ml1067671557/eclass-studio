package com.kemai.admin.dto;

public record ClassOverviewView(
        Long id,
        String name,
        String grade,
        int studentCount,
        int activeStudents,
        int accuracy,
        int mastery
) {
}