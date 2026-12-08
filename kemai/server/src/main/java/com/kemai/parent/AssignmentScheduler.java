package com.kemai.parent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class AssignmentScheduler {

    private final JdbcTemplate jdbcTemplate;

    @Scheduled(cron = "0 0 * * * *", zone = "Asia/Shanghai")
    @Transactional
    public void tick() {
        runNow();
    }

    @Transactional
    public void runNow() {
        jdbcTemplate.update("""
                update assignment_targets t set status = 'EXPIRED'
                from assignments a
                where a.id = t.assignment_id and a.due_at < now()
                  and t.status in ('ASSIGNED', 'IN_PROGRESS')
                """);
        jdbcTemplate.update("""
                update assignments set status = 'EXPIRED'
                where due_at < now() and status in ('ASSIGNED', 'IN_PROGRESS')
                """);
        List<Map<String, Object>> due = jdbcTemplate.queryForList("""
                select t.student_id, a.id, a.title, a.due_at
                from assignment_targets t join assignments a on a.id = t.assignment_id
                where t.status in ('ASSIGNED', 'IN_PROGRESS')
                  and a.due_at between now() and now() + interval '24 hours'
                  and not exists (select 1 from notifications n
                                  where n.user_id = t.student_id and n.type = 'ASSIGNMENT_DUE' and n.related_id = a.id)
                """);
        for (Map<String, Object> row : due) {
            jdbcTemplate.update("""
                    insert into notifications (user_id, type, title, body, related_type, related_id)
                    values (?, 'ASSIGNMENT_DUE', ?, ?, 'ASSIGNMENT', ?)
                    """, row.get("student_id"), "任务即将到期",
                    "任务「" + row.get("title") + "」将在 24 小时内到期。", row.get("id"));
        }
        if (!due.isEmpty()) log.info("Assignment reminders created: {}", due.size());
    }
}