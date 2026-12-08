package com.kemai.parent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AssignmentReminderScheduler {

    private final AssignmentService assignmentService;

    @Scheduled(cron = "0 0 8 * * *", zone = "Asia/Shanghai")
    public void expireOverdueAssignments() {
        int expired = assignmentService.expireOverdue();
        if (expired > 0) log.info("Expired {} overdue assignment targets", expired);
    }
}
