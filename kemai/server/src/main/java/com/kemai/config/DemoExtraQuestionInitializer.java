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
@Order(6)
@RequiredArgsConstructor
public class DemoExtraQuestionInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Value("${app.seed-demo-content:true}")
    private boolean seedContent;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedContent) return;
        jdbcTemplate.update("""
                insert into questions
                    (id, question_type, parent_question_id, stem, options, correct_answers,
                     explanation, material, source, difficulty, grade, status)
                values (1006, 'SINGLE_CHOICE', null, ?, cast(? as jsonb), cast(? as jsonb), ?, ?, ?, 2, '七年级', 'PUBLISHED')
                on conflict (id) do nothing
                """,
                "宋代城市中出现的「瓦子」主要功能是（ ）",
                "{\"A\":\"政府办公\",\"B\":\"市民娱乐与商业活动\",\"C\":\"军队训练\",\"D\":\"海外贸易管理\"}",
                "[\"B\"]",
                "瓦子是宋代城市中的娱乐场所，也带动周边商业活动。",
                "瓦子勾栏，终日居止，不以风雨寒暑，诸棚看人，日日如是。",
                "《东京梦华录》");
        jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (1006, 1) on conflict do nothing");
        jdbcTemplate.queryForObject("select setval(pg_get_serial_sequence('questions','id'), (select max(id) from questions))", Long.class);
        log.info("Extra demo question ready: q1006");
    }
}