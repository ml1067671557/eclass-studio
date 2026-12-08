package com.kemai.parent.dto;

import java.time.LocalDate;
import java.util.Map;

public record WeeklyReportView(
        LocalDate periodStart,
        LocalDate periodEnd,
        String source,
        Map<String, Object> payload
) {
}