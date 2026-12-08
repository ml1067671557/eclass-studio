package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;

@RestController
@RequestMapping("/api/v1/student/study-time")
@RequiredArgsConstructor
public class StudyTimeController {

    private final JdbcTemplate jdbcTemplate;

    @PostMapping
    public ApiResponse<Void> record(@RequestBody StudyTimeRequest request) {
        if (!StpUtil.hasRole("STUDENT")) throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
        int seconds = request.seconds() == null ? 0 : Math.max(0, Math.min(60, request.seconds()));
        if (seconds == 0) return ApiResponse.ok(null);
        LocalDate day = LocalDate.now(ZoneId.of("Asia/Shanghai"));
        jdbcTemplate.update("""
                insert into study_time_daily (user_id, day, seconds, updated_at) values (?, ?, ?, now())
                on conflict (user_id, day) do update set seconds = study_time_daily.seconds + excluded.seconds,
                    updated_at = now()
                """, StpUtil.getLoginIdAsLong(), day, seconds);
        return ApiResponse.ok(null);
    }

    public record StudyTimeRequest(Integer seconds) {
    }
}