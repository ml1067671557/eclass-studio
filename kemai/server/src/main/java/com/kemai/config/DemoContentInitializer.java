package com.kemai.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@Order(3)
@RequiredArgsConstructor
public class DemoContentInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Value("${app.seed-demo-content:true}")
    private boolean seedContent;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedContent) return;
        Long count = jdbcTemplate.queryForObject("select count(*) from knowledge_points", Long.class);
        if (count != null && count > 0) return;

        jdbcTemplate.update("insert into knowledge_points (id, name, period, module, description, status) values (1, ?, ?, ?, ?, 'ACTIVE')",
                "城市与商业", "宋", "城市", "坊市、夜市、瓦子与商业活动");
        jdbcTemplate.update("insert into knowledge_points (id, name, period, module, description, status) values (2, ?, ?, ?, ?, 'ACTIVE')",
                "史料证据", "通史", "方法", "从材料找证据，区分现象与结论");
        jdbcTemplate.update("insert into knowledge_points (id, name, period, module, description, status) values (3, ?, ?, ?, ?, 'ACTIVE')",
                "坊市制", "宋", "制度", "唐代坊市制到宋代街市的变化");

        insertQuestion(1001L, "SINGLE_CHOICE", null,
                "据《东京梦华录》，汴京虹桥「其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹」。这则材料最能说明北宋（ ）",
                "{\"A\":\"城市商业突破了时空限制\",\"B\":\"桥梁建造技术达到较高水平\",\"C\":\"市民阶层开始形成\",\"D\":\"漕运已经完全取代海运\"}",
                "[\"B\"]",
                "「无柱」「巨木虚架」「丹雘」都在描述桥梁的结构与工艺，最直接的结论是桥梁建造技术。",
                "其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹。", "《东京梦华录》卷二", 2, "PUBLISHED");
        insertQuestion(1002L, "MULTIPLE_CHOICE", null,
                "下列哪些现象可以说明宋代商业活动突破了时空限制？（多选）",
                "{\"A\":\"夜市直至三更尽\",\"B\":\"坊市四周筑有围墙\",\"C\":\"店铺随处开设\",\"D\":\"市舶司管理海外贸易\"}",
                "[\"A\",\"C\"]",
                "「夜市」体现时间，店铺随处开设体现空间；B 是唐代坊市特征，D 是海外贸易管理。",
                "夜市直至三更尽，才五更又复开张。", "《东京梦华录》卷三", 3, "PUBLISHED");
        insertQuestion(1003L, "TRUE_FALSE", null,
                "宋代汴京的夜市可以开到三更，说明商业活动已经完全不受政府管理。",
                "{\"T\":\"正确\",\"F\":\"错误\"}",
                "[\"F\"]",
                "夜市说明时间限制被突破，但不能推出政府完全放弃管理。",
                "夜市直至三更尽，才五更又复开张。", "《东京梦华录》卷三", 2, "PUBLISHED");
        insertQuestion(1004L, "MATERIAL", null,
                "阅读材料，回答下面的问题。",
                "{}",
                "[]",
                "",
                "唐宋城市变化：唐代长安坊市分离，宋代汴京店铺随处开设，夜市通晓不绝。",
                "城市史料组合", 3, "PUBLISHED");
        insertQuestion(1005L, "SINGLE_CHOICE", 1004L,
                "材料中「店铺随处开设，夜市通晓不绝」共同说明（ ）",
                "{\"A\":\"商业活动突破时空限制\",\"B\":\"政府完全放弃商业管理\",\"C\":\"自然经济开始解体\",\"D\":\"城市人口超过农村\"}",
                "[\"A\"]",
                "「随处」对应空间，「通晓」对应时间。",
                "店铺随处开设，夜市通晓不绝。", "宋代城市笔记", 3, "PUBLISHED");

        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1001, 1) on conflict do nothing");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1002, 1) on conflict do nothing");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1002, 3) on conflict do nothing");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1003, 1) on conflict do nothing");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1004, 1) on conflict do nothing");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1005, 1) on conflict do nothing");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1005, 3) on conflict do nothing");

        jdbcTemplate.update("insert into historical_maps (id, name, period, description, status) values (1, ?, ?, ?, 'ACTIVE')",
                "北宋 · 汴京", "宋", "虹桥、州桥、瓦子与城市商业");
        jdbcTemplate.update("insert into map_nodes (id, map_id, name, x, y, description, source, question_id, sort_order) values (1, 1, ?, 42, 38, ?, ?, 1001, 1)",
                "虹桥", "桥市与建造", "《东京梦华录》");
        jdbcTemplate.update("insert into map_nodes (id, map_id, name, x, y, description, source, question_id, sort_order) values (2, 1, ?, 55, 52, ?, ?, 1002, 2)",
                "州桥", "夜市与商业", "《东京梦华录》");
        jdbcTemplate.update("insert into map_nodes (id, map_id, name, x, y, description, source, question_id, sort_order) values (3, 1, ?, 63, 44, ?, ?, 1003, 3)",
                "瓦子", "市民娱乐与消费", "《东京梦华录》");

        resequence("questions");
        resequence("knowledge_points");
        resequence("historical_maps");
        resequence("map_nodes");
        log.info("Demo content ready: 3 knowledge points, 5 questions (single/multiple/true-false/material), 1 map, 3 nodes");
    }

    private void insertQuestion(Long id, String type, Long parentId, String stem, String options,
                                String correctAnswers, String explanation, String material,
                                String source, int difficulty, String status) {
        jdbcTemplate.update("""
                insert into questions
                    (id, question_type, parent_question_id, stem, options, correct_answers,
                     explanation, material, source, difficulty, status)
                values (?, ?, ?, ?, cast(? as jsonb), cast(? as jsonb), ?, ?, ?, ?, ?)
                on conflict (id) do nothing
                """, id, type, parentId, stem, options, correctAnswers, explanation, material, source, difficulty, status);
    }

    private void resequence(String table) {
        jdbcTemplate.queryForObject(
                "select setval(pg_get_serial_sequence('" + table + "', 'id'), coalesce((select max(id) from " + table + "), 1))",
                Long.class);
    }
}