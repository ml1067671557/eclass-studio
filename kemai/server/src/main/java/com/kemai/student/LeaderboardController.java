package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.LeaderboardEntryView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/student/leaderboard")
@RequiredArgsConstructor
public class LeaderboardController {

    private final LeaderboardService service;

    @GetMapping
    public ApiResponse<List<LeaderboardEntryView>> leaderboard(@RequestParam(defaultValue = "correct") String type,
                                                               @RequestParam(defaultValue = "7") int days) {
        if (!StpUtil.hasRole("STUDENT")) throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
        return ApiResponse.ok(service.leaderboard(StpUtil.getLoginIdAsLong(), type, days));
    }
}