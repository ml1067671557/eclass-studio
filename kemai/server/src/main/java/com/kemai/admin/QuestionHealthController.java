package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/questions")
@RequiredArgsConstructor
public class QuestionHealthController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/health")
    public ApiResponse<Map<String, Object>> health() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
        Map<String, Object> overall = jdbcTemplate.queryForMap("""
                select count(*) as total,
                       count(*) filter (where status = 'PUBLISHED') as published,
                       count(*) filter (where review_status in ('DRAFT', 'PENDING')) as pending_review,
                       count(*) filter (where status = 'PUBLISHED' and not exists
                           (select 1 from answer_attempts a where a.question_id = q.id)) as zero_attempts,
                       count(*) filter (where explanation is null or length(btrim(explanation)) < 10) as missing_explanations,
                       count(*) filter (where explanation is not null and length(btrim(explanation)) between 10 and 14) as short_explanations,
                       count(*) filter (where explanation is not null and length(btrim(explanation)) >= 15
                           and (explanation like '%材料%' or explanation like '%因为%' or explanation like '%说明%'
                                or explanation like '%反映%' or explanation like '%所以%')) as structured_explanations
                from questions q
                """);
        List<Map<String, Object>> points = jdbcTemplate.queryForList("""
                select k.id, k.name,
                       count(distinct q.id) as total,
                       count(distinct q.id) filter (where q.status = 'PUBLISHED') as published,
                       count(distinct q.id) filter (where q.status = 'PUBLISHED' and not exists
                           (select 1 from answer_attempts a where a.question_id = q.id)) as zero_attempts,
                       count(distinct q.id) filter (where q.review_status in ('DRAFT', 'PENDING')) as pending_review,
                       count(distinct q.id) filter (where q.explanation is null or length(btrim(q.explanation)) < 10) as missing_explanations,
                       count(distinct q.id) filter (where q.explanation is not null and length(btrim(q.explanation)) between 10 and 14) as short_explanations,
                       count(distinct q.id) filter (where q.explanation is not null and length(btrim(q.explanation)) >= 15
                           and (q.explanation like '%材料%' or q.explanation like '%因为%' or q.explanation like '%说明%'
                                or q.explanation like '%反映%' or q.explanation like '%所以%')) as structured_explanations,
                       coalesce(round(avg(case when a.is_correct then 100.0 else 0 end)), 0) as accuracy
                from knowledge_points k
                left join question_knowledge_points x on x.knowledge_point_id = k.id
                left join questions q on q.id = x.question_id
                left join answer_attempts a on a.question_id = q.id
                group by k.id, k.name order by total asc, k.id
                """);
        return ApiResponse.ok(Map.of("overall", overall, "knowledgePoints", points));
    }
}