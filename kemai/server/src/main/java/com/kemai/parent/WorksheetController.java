package com.kemai.parent;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.parent.dto.WorksheetQuestion;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/parent/children")
@RequiredArgsConstructor
public class WorksheetController {

    private final WorksheetService worksheetService;

    @GetMapping("/{childId}/worksheet")
    public ApiResponse<List<WorksheetQuestion>> worksheet(@PathVariable Long childId) {
        if (!StpUtil.hasRole("PARENT")) throw new BusinessException("FORBIDDEN", "需要家长权限", HttpStatus.FORBIDDEN);
        return ApiResponse.ok(worksheetService.forChild(StpUtil.getLoginIdAsLong(), childId));
    }
}