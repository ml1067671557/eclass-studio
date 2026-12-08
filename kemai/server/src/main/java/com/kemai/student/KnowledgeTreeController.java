package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.KnowledgeTreeView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/student/knowledge-tree")
@RequiredArgsConstructor
public class KnowledgeTreeController {

    private final KnowledgeTreeService service;

    @GetMapping
    public ApiResponse<KnowledgeTreeView> tree() {
        if (!StpUtil.hasRole("STUDENT")) throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
        return ApiResponse.ok(service.tree(StpUtil.getLoginIdAsLong()));
    }
}