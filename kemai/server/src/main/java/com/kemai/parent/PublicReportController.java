package com.kemai.parent;

import com.kemai.common.ApiResponse;
import com.kemai.parent.dto.WeeklyReportView;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/reports")
@RequiredArgsConstructor
public class PublicReportController {

    private final ReportService reportService;

    @GetMapping("/{token}")
    public ApiResponse<WeeklyReportView> shared(@PathVariable String token) {
        return ApiResponse.ok(reportService.getShared(token));
    }
}