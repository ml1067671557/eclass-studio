package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.admin.dto.AdminKnowledgePointView;
import com.kemai.admin.dto.AdminQuestionRequest;
import com.kemai.admin.dto.AdminQuestionView;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/questions")
@RequiredArgsConstructor
public class AdminQuestionController {

    private final AdminQuestionService service;

    @GetMapping
    public ApiResponse<Map<String, Object>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String reviewStatus,
            @RequestParam(required = false) String grade,
            @RequestParam(required = false) Long knowledgePointId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        requireAdmin();
        return ApiResponse.ok(service.list(q, type, status, reviewStatus, grade, knowledgePointId, page, size));
    }

    @GetMapping("/knowledge-points")
    public ApiResponse<List<AdminKnowledgePointView>> knowledgePoints() {
        requireAdmin();
        return ApiResponse.ok(service.knowledgePoints());
    }

    @GetMapping("/{id}")
    public ApiResponse<AdminQuestionView> get(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok(service.get(id));
    }

    @PostMapping
    public ApiResponse<AdminQuestionView> create(@RequestBody AdminQuestionRequest request) {
        requireAdmin();
        return ApiResponse.ok("题目已创建", service.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<AdminQuestionView> update(@PathVariable Long id, @RequestBody AdminQuestionRequest request) {
        requireAdmin();
        return ApiResponse.ok("题目已更新", service.update(id, request));
    }

    @PostMapping("/{id}/review")
    public ApiResponse<AdminQuestionView> review(@PathVariable Long id, @RequestBody com.kemai.admin.dto.ReviewRequest request) {
        requireAdmin();
        return ApiResponse.ok("审核状态已更新", service.review(id, request.decision(), request.comment(), StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/{id}/versions")
    public ApiResponse<java.util.List<com.kemai.admin.dto.QuestionVersionView>> versions(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok(service.versions(id));
    }

    @PostMapping("/{id}/archive")
    public ApiResponse<Void> archive(@PathVariable Long id) {
        requireAdmin();
        service.archive(id);
        return ApiResponse.ok("题目已归档", null);
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}