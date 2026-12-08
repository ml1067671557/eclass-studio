package com.kemai.audit;

import cn.dev33.satoken.stp.StpUtil;
import cn.hutool.json.JSONUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditService {

    private final JdbcTemplate jdbcTemplate;

    public void record(String action, String targetType, Long targetId,
                       Map<String, Object> before, Map<String, Object> after, String reason) {
        Long actorId = null;
        String actorRole = null;
        try {
            actorId = StpUtil.getLoginIdAsLong();
            actorRole = StpUtil.getRoleList().stream().findFirst().orElse(null);
        } catch (Exception ex) {
            log.debug("No login context for audit action {}", action);
        }
        String beforeJson = before == null ? null : JSONUtil.toJsonStr(before);
        String afterJson = after == null ? null : JSONUtil.toJsonStr(after);
        jdbcTemplate.update("""
                insert into audit_logs
                    (actor_user_id, actor_role, action, target_type, target_id, before_json, after_json, reason)
                values (?, ?, ?, ?, ?, cast(? as jsonb), cast(? as jsonb), ?)
                """, actorId, actorRole, action, targetType, targetId, beforeJson, afterJson, reason);
    }
}