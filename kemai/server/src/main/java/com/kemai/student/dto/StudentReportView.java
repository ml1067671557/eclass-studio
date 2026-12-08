package com.kemai.student.dto;

import java.util.List;

public record StudentReportView(
        String displayName,
        String className,
        int streakDays,
        int totalAnswered,
        int totalCorrect,
        int accuracy,
        int weekAnswered,
        int weekCorrect,
        int weekAccuracy,
        int activeDays,
        int minutes,
        int masteredWrong,
        int totalWrong,
        List<KnowledgePointStat> knowledgePoints,
        List<TrendPoint> trend,
        List<Action> actions,
        int goalTarget,
        int goalActual,
        String goalStatus,
        int retryCorrect,
        int retryTotal,
        int coveredKnowledgePoints,
        int examCount,
        double averageExamScore,
        int unanswered,
        int visibleMinutes
) {
    public record KnowledgePointStat(Long id, String name, int attempts, int correctRate, String status) {
    }

    public record TrendPoint(String date, int answered, int accuracy) {
    }

    public record Action(String title, String detail, String route) {
    }
}