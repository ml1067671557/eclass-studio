package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.AnswerRecordView;
import com.kemai.student.dto.KnowledgeRecordView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/student/learning-records")
@RequiredArgsConstructor
public class LearningRecordController {

    private final LearningRecordService service;

    @GetMapping
    public ApiResponse<List<KnowledgeRecordView>> records() {
        requireStudent();
        return ApiResponse.ok(service.records(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/{kpId}/answers")
    public ApiResponse<List<AnswerRecordView>> answers(@PathVariable Long kpId) {
        requireStudent();
        return ApiResponse.ok(service.answers(StpUtil.getLoginIdAsLong(), kpId));
    }

    private void requireStudent() {
        if (!StpUtil.hasRole("STUDENT")) throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
    }
}