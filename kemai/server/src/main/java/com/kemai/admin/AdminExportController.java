package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/export")
@RequiredArgsConstructor
public class AdminExportController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/users.csv")
    public ResponseEntity<byte[]> users() {
        requireAdmin();
        StringBuilder csv = new StringBuilder("\uFEFF姓名,登录账号,角色,状态,班级,创建时间\n");
        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                select u.display_name, u.login_name, u.role, u.status, coalesce(c.name, '') class_name, u.created_at
                from users u left join student_profiles sp on sp.user_id = u.id
                left join classes c on c.id = sp.class_id order by u.id
                """);
        for (Map<String, Object> row : rows) csv.append(csv(row.get("display_name"))).append(',').append(csv(row.get("login_name")))
                .append(',').append(csv(row.get("role"))).append(',').append(csv(row.get("status")))
                .append(',').append(csv(row.get("class_name"))).append(',').append(csv(row.get("created_at"))).append('\n');
        return download("users.csv", csv.toString());
    }

    @GetMapping("/classes.csv")
    public ResponseEntity<byte[]> classes() {
        requireAdmin();
        StringBuilder csv = new StringBuilder("\uFEFF班级,年级,学生数,状态\n");
        jdbcTemplate.query("""
                select c.name, c.grade, c.status, (select count(*) from student_profiles sp where sp.class_id = c.id) as count
                from classes c order by c.id
                """, rs -> {
            try { csv.append(csv(rs.getString("name"))).append(',').append(csv(rs.getString("grade"))).append(',')
                    .append(rs.getInt("count")).append(',').append(csv(rs.getString("status"))).append('\n'); } catch (Exception ignored) {}
        });
        return download("classes.csv", csv.toString());
    }

    @GetMapping("/questions.csv")
    public ResponseEntity<byte[]> questions() {
        requireAdmin();
        StringBuilder csv = new StringBuilder("\uFEFF题型,题干,年级,难度,状态,来源,创建时间\n");
        jdbcTemplate.query("""
                select question_type, stem, grade, difficulty, status, source, created_at
                from questions q order by q.id
                """, rs -> {
            try { csv.append(csv(rs.getString("question_type"))).append(',').append(csv(rs.getString("stem"))).append(',')
                    .append(csv(rs.getString("grade"))).append(',').append(rs.getInt("difficulty")).append(',')
                    .append(csv(rs.getString("status"))).append(',').append(csv(rs.getString("source"))).append(',')
                    .append(csv(rs.getObject("created_at"))).append('\n'); } catch (Exception ignored) {}
        });
        return download("questions.csv", csv.toString());
    }

    private ResponseEntity<byte[]> download(String name, String csv) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + name)
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }

    private String csv(Object value) {
        if (value == null) return "";
        String text = String.valueOf(value).replace("\"", "\"\"");
        return "\"" + text + "\"";
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}