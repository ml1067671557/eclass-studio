package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import cn.hutool.json.JSONUtil;
import com.alibaba.excel.EasyExcel;
import com.alibaba.excel.ExcelWriter;
import com.alibaba.excel.write.metadata.WriteSheet;
import com.kemai.admin.dto.ImportBatchView;
import com.kemai.admin.dto.ImportCommitRequest;
import com.kemai.admin.dto.ImportPreviewView;
import com.kemai.admin.dto.QuestionImportRow;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/questions")
@RequiredArgsConstructor
public class QuestionImportController {

    private final QuestionImportService service;
    private final DocumentParseService documentParseService;

    @PostMapping("/import/preview")
    public ApiResponse<ImportPreviewView> preview(@RequestBody List<QuestionImportRow> rows) {
        requireAdmin();
        return ApiResponse.ok(service.preview(rows));
    }

    @PostMapping(value = "/import/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, String>> extract(@RequestParam("file") MultipartFile file) {
        requireAdmin();
        return ApiResponse.ok(Map.of("text", documentParseService.extract(file)));
    }

    @PostMapping(value = "/import/headers/csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<List<String>> csvHeaders(@RequestParam("file") MultipartFile file) throws Exception {
        requireAdmin();
        return ApiResponse.ok(service.csvHeaders(file.getInputStream()));
    }

    @PostMapping(value = "/import/headers/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<List<String>> excelHeaders(@RequestParam("file") MultipartFile file) throws Exception {
        requireAdmin();
        return ApiResponse.ok(service.excelHeaders(file.getInputStream()));
    }

    @PostMapping(value = "/import/preview/csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<ImportPreviewView> previewCsv(@RequestParam("file") MultipartFile file,
                                                     @RequestParam(required = false) String mapping) throws Exception {
        requireAdmin();
        return ApiResponse.ok(service.preview(service.parseCsv(file.getInputStream(), parseMapping(mapping))));
    }

    @PostMapping(value = "/import/preview/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<ImportPreviewView> previewExcel(@RequestParam("file") MultipartFile file,
                                                       @RequestParam(required = false) String mapping) throws Exception {
        requireAdmin();
        return ApiResponse.ok(service.preview(service.parseExcel(file.getInputStream(), parseMapping(mapping))));
    }

    @SuppressWarnings("unchecked")
    private java.util.Map<String, String> parseMapping(String mapping) {
        return mapping == null || mapping.isBlank() ? java.util.Map.of() : JSONUtil.toBean(mapping, java.util.Map.class);
    }

    @PostMapping("/import/commit")
    public ApiResponse<Map<String, Integer>> commit(@RequestBody ImportCommitRequest request) {
        requireAdmin();
        long batchId = service.commit(request.fileName(), request.rows(), StpUtil.getLoginIdAsLong());
        return ApiResponse.ok("导入完成", Map.of("batchId", (int) batchId, "imported", service.importedCount(batchId)));
    }

    @GetMapping("/import/batches")
    public ApiResponse<List<ImportBatchView>> batches() {
        requireAdmin();
        return ApiResponse.ok(service.batches());
    }

    @PostMapping("/import/batches/{id}/rollback")
    public ApiResponse<Map<String, Integer>> rollback(@PathVariable Long id) {
        requireAdmin();
        return ApiResponse.ok("已回滚该批次", Map.of("archived", service.rollback(id)));
    }

    // Compatibility endpoints for older clients.
    @PostMapping("/import")
    public ApiResponse<Map<String, Integer>> importQuestions(@RequestBody List<QuestionImportRow> rows) {
        requireAdmin();
        long batchId = service.commit(null, rows, StpUtil.getLoginIdAsLong());
        return ApiResponse.ok(Map.of("batchId", (int) batchId, "imported", service.importedCount(batchId)));
    }

    @PostMapping(value = "/import/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, Integer>> importExcel(@RequestParam("file") MultipartFile file) throws Exception {
        requireAdmin();
        return ApiResponse.ok(Map.of("imported", service.importExcel(file.getInputStream())));
    }

    @PostMapping(value = "/import/csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, Integer>> importCsv(@RequestParam("file") MultipartFile file) throws Exception {
        requireAdmin();
        return ApiResponse.ok(Map.of("imported", service.importCsv(file.getInputStream())));
    }

    private static final List<String> TEMPLATE_HEADERS = List.of(
            "type", "stem", "options", "correctAnswers", "explanation", "material", "source",
            "difficulty", "grade", "knowledgePointIds", "sourceUrl", "sourceSite", "licenseNote",
            "examYear", "examRegion", "duplicateCount", "knowledgeExtension");

    @GetMapping(value = "/template", produces = "text/csv")
    public ResponseEntity<byte[]> template() {
        requireAdmin();
        String sample = String.join(",",
                "SINGLE_CHOICE",
                csv("示例：宋代城市商业突破时间限制的直接表现是（ ）"),
                csv("{\"A\":\"出现早市和夜市\",\"B\":\"坊市严格分开\",\"C\":\"商业只在白天进行\",\"D\":\"市墙限制商铺\"}"),
                csv("[\"A\"]"),
                csv("早市、夜市说明商业活动不再严格受白天限制。解析应说明正确依据，并解释 B/C/D 为什么错误。"),
                "", csv("课脉原创"), "2", csv("七年级"), "1", "", "", csv("课脉自有"),
                "2026", csv("示例地区"), "1", csv("宋代商业活动在时间上的突破"));
        String csv = "\uFEFF" + String.join(",", TEMPLATE_HEADERS) + "\n" + sample + "\n";
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=questions-template.csv")
                .header("Content-Type", "text/csv; charset=UTF-8")
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping(value = "/template.xlsx")
    public ResponseEntity<byte[]> templateXlsx() {
        requireAdmin();
        List<List<String>> head = new ArrayList<>();
        for (String h : TEMPLATE_HEADERS) head.add(List.of(h));
        List<List<String>> rows = List.of(List.of(
                "SINGLE_CHOICE", "示例：宋代城市商业突破时间限制的直接表现是（ ）",
                "{\"A\":\"出现早市和夜市\",\"B\":\"坊市严格分开\",\"C\":\"商业只在白天进行\",\"D\":\"市墙限制商铺\"}",
                "[\"A\"]", "早市、夜市说明商业活动不再严格受白天限制。解析应说明正确依据，并解释 B/C/D 为什么错误。",
                "", "课脉原创", "2", "七年级", "1", "", "", "课脉自有", "2026", "示例地区", "1", "宋代商业活动在时间上的突破"));
        List<List<String>> tipsHead = List.of(List.of("字段"), List.of("要求"));
        List<List<String>> tips = List.of(
                List.of("type", "必填；SINGLE_CHOICE / MULTIPLE_CHOICE / TRUE_FALSE"),
                List.of("stem", "必填；题干"),
                List.of("options", "必填；JSON，如 {\"A\":\"...\",\"B\":\"...\"}"),
                List.of("correctAnswers", "必填；JSON 数组，如 [\"A\"]"),
                List.of("explanation", "必填；至少 20 字，正式内容建议 80 字以上"),
                List.of("source", "必填；原创/授权来源，不得填“网上”"),
                List.of("grade", "必填；如 七年级"),
                List.of("knowledgePointIds", "必填；知识点 ID，多个用逗号分隔"),
                List.of("licenseNote", "授权内容必须填写授权/版权备注"),
                List.of("examYear / examRegion", "可选；真题年份与地区"),
                List.of("duplicateCount", "可选；重复收录处数，默认 1"),
                List.of("knowledgeExtension", "可选；知识拓展，练习反馈展示"));
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ExcelWriter writer = EasyExcel.write(out).build();
        WriteSheet sheet1 = EasyExcel.writerSheet(0, "题目模板").head(head).build();
        writer.write(rows, sheet1);
        WriteSheet sheet2 = EasyExcel.writerSheet(1, "填写说明").head(tipsHead).build();
        writer.write(tips, sheet2);
        writer.finish();
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=questions-template.xlsx")
                .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                .body(out.toByteArray());
    }

    private String csv(String value) {
        return "\"" + (value == null ? "" : value.replace("\"", "\"\"")) + "\"";
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
    }
}