package com.kemai.parent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReportScheduler {

    private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");

    private final JdbcTemplate jdbcTemplate;
    private final ReportService reportService;

    @Scheduled(cron = "0 0 2 * * MON", zone = "Asia/Shanghai")
    public void generatePreviousWeekReports() {
        LocalDate thisMonday = LocalDate.now(ZONE).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekStart = thisMonday.minusWeeks(1);
        LocalDate weekEnd = weekStart.plusDays(6);
        List<Long> students = jdbcTemplate.queryForList(
                "select id from users where role = 'STUDENT' and status = 'ACTIVE' order by id", Long.class);
        int ok = 0;
        for (Long studentId : students) {
            try {
                reportService.generateScheduled(studentId, weekStart, weekEnd);
                ok++;
            } catch (Exception ex) {
                log.error("Weekly report generation failed for student {}", studentId, ex);
            }
        }
        log.info("Weekly report scheduler finished: period={}..{}, students={}, generated={}", weekStart, weekEnd, students.size(), ok);
    }
}