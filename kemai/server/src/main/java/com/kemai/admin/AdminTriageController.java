package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/triage")
@RequiredArgsConstructor
public class AdminTriageController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping
    public ApiResponse<List<Map<String, Object>>> list(@RequestParam(defaultValue = "ALL") String state) {
        requireAdmin();
        String where = "ALL".equalsIgnoreCase(state) ? "" : " and q.content_state = ?";
        List<Map<String, Object>> args = List.of();
        if (where.isEmpty()) {
            return ApiResponse.ok(jdbcTemplate.queryForList("""
                    select q.id, q.stem, q.question_type, q.source, q.status, q.review_status, q.content_state, q.updated_at
                    from questions q where q.content_state <> 'READY' and q.question_type <> 'MATERIAL'
                      and q.status <> 'ARCHIVED' order by q.updated_at desc limit 100
                    """));
        }
        return ApiResponse.ok(jdbcTemplate.queryForList("""
                select q.id, q.stem, q.question_type, q.source, q.status, q.review_status, q.content_state, q.updated_at
                from questions q where q.content_state = ? and q.question_type <> 'MATERIAL'
                  and q.status <> 'ARCHIVED' order by q.updated_at desc limit 100
                """, state));
    }

    @PostMapping("/{id}/ready")
    public ApiResponse<Void> ready(@PathVariable Long id) {
        requireAdmin();
        if (jdbcTemplate.update("update questions set content_state = 'READY', updated_at = now() where id = ?", id) == 0) {
            throw new BusinessException("QUESTION_NOT_FOUND", "题目不存在", HttpStatus.NOT_FOUND);
        }
        return ApiResponse.ok("已转为正式内容", null);
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}