package com.kemai.parent;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.parent.dto.ProposeGoalRequest;
import com.kemai.parent.dto.WeeklyGoalView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class WeeklyGoalController {

    private final WeeklyGoalService service;

    @GetMapping("/student/goals")
    public ApiResponse<List<WeeklyGoalView>> studentGoals() {
        requireStudent();
        return ApiResponse.ok(service.studentGoals(StpUtil.getLoginIdAsLong()));
    }

    @PostMapping("/student/goals/{id}/respond")
    public ApiResponse<WeeklyGoalView> respond(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        requireStudent();
        String action = body.get("action") == null ? "ACCEPT" : String.valueOf(body.get("action"));
        Integer target = body.get("targetQuestions") == null ? null : ((Number) body.get("targetQuestions")).intValue();
        return ApiResponse.ok("周目标已更新", service.respond(StpUtil.getLoginIdAsLong(), id, action, target));
    }

    @GetMapping("/parent/children/{childId}/goals")
    public ApiResponse<List<WeeklyGoalView>> parentGoals(@PathVariable Long childId) {
        requireParent();
        return ApiResponse.ok(service.parentGoals(StpUtil.getLoginIdAsLong(), childId));
    }

    @PostMapping("/parent/children/{childId}/goals")
    public ApiResponse<WeeklyGoalView> propose(@PathVariable Long childId, @RequestBody ProposeGoalRequest request) {
        requireParent();
        return ApiResponse.ok("周目标已发出", service.propose(StpUtil.getLoginIdAsLong(), childId,
                request.targetQuestions() == null ? 5 : request.targetQuestions(), request.focusNote()));
    }

    private void requireStudent() {
        if (!StpUtil.hasRole("STUDENT")) throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
    }
    private void requireParent() {
        if (!StpUtil.hasRole("PARENT")) throw new BusinessException("FORBIDDEN", "需要家长权限", HttpStatus.FORBIDDEN);
    }
}