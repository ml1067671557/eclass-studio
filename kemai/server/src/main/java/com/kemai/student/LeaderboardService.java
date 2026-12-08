package com.kemai.student;

import com.kemai.student.dto.LeaderboardEntryView;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LeaderboardService {

    private final JdbcTemplate jdbcTemplate;

    public List<LeaderboardEntryView> leaderboard(Long studentId, String type, int days) {
        boolean progress = "progress".equals(type);
        int window = progress ? 14 : days <= 7 ? 7 : 30;
        String metric = switch (type == null ? "correct" : type) {
            case "accuracy" -> "case when count(a.id) = 0 then 0 else round(count(*) filter (where a.is_correct) * 100.0 / count(a.id)) end";
            case "volume" -> "count(a.id)";
            case "progress" -> "(count(distinct a.question_id) filter (where a.is_correct and a.created_at >= now() - interval '7 days') - count(distinct a.question_id) filter (where a.is_correct and a.created_at < now() - interval '7 days'))";
            default -> "count(distinct a.question_id) filter (where a.is_correct)";
        };
        String order = "accuracy".equals(type) ? "value desc, attempts desc" : "value desc, u.id";
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select u.id, u.display_name,
                       count(distinct a.question_id) filter (where a.is_correct) as correct_count,
                       count(a.id) as attempts,
                       %s as value
                from users u
                join student_profiles sp on sp.user_id = u.id
                left join answer_attempts a on a.student_id = u.id
                    and a.created_at >= now() - (? || ' days')::interval
                where u.role = 'STUDENT' and u.status = 'ACTIVE'
                  and sp.class_id = (select class_id from student_profiles where user_id = ?)
                group by u.id, u.display_name
                order by %s
                limit 50
                """.formatted(metric, order), String.valueOf(window), studentId);
        List<LeaderboardEntryView> out = new ArrayList<>();
        int rank = 1;
        for (Map<String, Object> row : rows) {
            out.add(new LeaderboardEntryView(rank++, String.valueOf(row.get("display_name")),
                    ((Number) row.get("value")).intValue(),
                    ((Number) row.get("id")).longValue() == studentId));
        }
        return out;
    }
}