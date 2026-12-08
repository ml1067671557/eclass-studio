package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.ExamSettingsView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/exam-settings")
@RequiredArgsConstructor
public class AdminExamSettingsController {

    private final ExamSettingsService service;

    @GetMapping
    public ApiResponse<ExamSettingsView> get() {
        requireAdmin();
        return ApiResponse.ok(service.get());
    }

    @PutMapping
    public ApiResponse<ExamSettingsView> update(@RequestBody ExamSettingsView request) {
        requireAdmin();
        return ApiResponse.ok(service.update(request.questionCount(), request.durationMinutes(), request.passScore()));
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) {
            throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
        }
    }
}