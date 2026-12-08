package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.ExplainReceiptView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ExplainReceiptController {

    private final ExplainReceiptService service;

    @GetMapping("/student/explanations")
    public ApiResponse<List<ExplainReceiptView>> studentList() {
        requireStudent();
        return ApiResponse.ok(service.studentReceipts(StpUtil.getLoginIdAsLong(), 10));
    }

    @PostMapping("/student/explanations")
    public ApiResponse<ExplainReceiptView> save(@RequestBody Map<String, Object> body) {
        requireStudent();
        Long questionId = body.get("questionId") == null ? null : ((Number) body.get("questionId")).longValue();
        String content = body.get("content") == null ? "" : String.valueOf(body.get("content"));
        int duration = body.get("durationSeconds") == null ? 0 : ((Number) body.get("durationSeconds")).intValue();
        return ApiResponse.ok("讲题记录已保存", service.save(StpUtil.getLoginIdAsLong(), questionId, content, duration));
    }

    @GetMapping("/parent/children/{childId}/explanations")
    public ApiResponse<List<ExplainReceiptView>> parentList(@PathVariable Long childId) {
        if (!StpUtil.hasRole("PARENT")) throw new BusinessException("FORBIDDEN", "需要家长权限", HttpStatus.FORBIDDEN);
        return ApiResponse.ok(service.parentReceipts(StpUtil.getLoginIdAsLong(), childId));
    }

    private void requireStudent() {
        if (!StpUtil.hasRole("STUDENT")) throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
    }
}