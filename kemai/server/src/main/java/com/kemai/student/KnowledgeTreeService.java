package com.kemai.student;

import com.kemai.student.dto.KnowledgeTreeView;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class KnowledgeTreeService {

    private final JdbcTemplate jdbcTemplate;

    public KnowledgeTreeView tree(Long studentId) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select k.id, k.name, k.period, k.module, k.era,
                       count(q.id) filter (where q.status = 'PUBLISHED' and not coalesce(q.is_demo, false)) as question_count,
                       (select count(*) from answer_attempts a join question_knowledge_points xa on xa.question_id = a.question_id
                        where xa.knowledge_point_id = k.id and a.student_id = ?) as attempts,
                       (select count(*) from answer_attempts a join question_knowledge_points xa on xa.question_id = a.question_id
                        where xa.knowledge_point_id = k.id and a.student_id = ? and a.is_correct) as correct_count,
                       (select max(a.created_at) from answer_attempts a join question_knowledge_points xa on xa.question_id = a.question_id
                        where xa.knowledge_point_id = k.id and a.student_id = ?) as last_practiced_at
                from knowledge_points k
                left join question_knowledge_points x on x.knowledge_point_id = k.id
                left join questions q on q.id = x.question_id
                group by k.id, k.name, k.period, k.module, k.era
                order by k.era, k.module, k.id
                """, studentId, studentId, studentId);
        Map<String, List<Map<String, Object>>> byEra = new LinkedHashMap<>();
        for (Map<String, Object> row : rows) {
            byEra.computeIfAbsent(String.valueOf(row.get("era")), k -> new ArrayList<>()).add(row);
        }
        List<KnowledgeTreeView.EraGroup> eras = new ArrayList<>();
        for (Map.Entry<String, List<Map<String, Object>>> eraEntry : byEra.entrySet()) {
            Map<String, List<Map<String, Object>>> byModule = new LinkedHashMap<>();
            for (Map<String, Object> row : eraEntry.getValue()) {
                byModule.computeIfAbsent(String.valueOf(row.get("module")), k -> new ArrayList<>()).add(row);
            }
            List<KnowledgeTreeView.ModuleGroup> modules = new ArrayList<>();
            int eraCount = 0;
            for (Map.Entry<String, List<Map<String, Object>>> moduleEntry : byModule.entrySet()) {
                int count = 0;
                List<KnowledgeTreeView.Node> nodes = new ArrayList<>();
                for (Map<String, Object> row : moduleEntry.getValue()) {
                    int qc = ((Number) row.get("question_count")).intValue();
                    count += qc;
                    int attempts = ((Number) row.get("attempts")).intValue();
                    int correctCount = ((Number) row.get("correct_count")).intValue();
                    int accuracy = attempts == 0 ? 0 : (int) Math.round(correctCount * 100.0 / attempts);
                    String lastPracticedAt = row.get("last_practiced_at") == null ? null : String.valueOf(row.get("last_practiced_at"));
                    nodes.add(new KnowledgeTreeView.Node(((Number) row.get("id")).longValue(),
                            String.valueOf(row.get("name")), String.valueOf(row.get("period")), qc,
                            attempts, accuracy, lastPracticedAt));
                }
                eraCount += count;
                modules.add(new KnowledgeTreeView.ModuleGroup(moduleEntry.getKey(), count, nodes));
            }
            eras.add(new KnowledgeTreeView.EraGroup(eraEntry.getKey(), eraCount, modules));
        }
        return new KnowledgeTreeView(eras);
    }
}