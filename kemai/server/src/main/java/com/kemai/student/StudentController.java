package com.kemai.student;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.student.dto.AnswerRequest;
import com.kemai.student.dto.AnswerResult;
import com.kemai.student.dto.PracticeSessionView;
import com.kemai.student.dto.PracticeStartRequest;
import com.kemai.student.dto.SessionSummary;
import com.kemai.student.dto.StudentTodayView;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/student")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final ExamSettingsService examSettingsService;
    private final com.kemai.parent.AssignmentService assignmentService;
    private final PaperService paperService;

    @GetMapping("/today")
    public ApiResponse<StudentTodayView> today() {
        requireStudent();
        return ApiResponse.ok(studentService.today(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/atlas/timeline")
    public ApiResponse<java.util.List<com.kemai.student.dto.TimelinePeriodView>> timeline() {
        requireStudent();
        return ApiResponse.ok(studentService.timeline());
    }

    @GetMapping("/exams/history")
    public ApiResponse<java.util.List<com.kemai.student.dto.ExamHistoryView>> examHistory() {
        requireStudent();
        return ApiResponse.ok(studentService.examHistory(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/papers")
    public ApiResponse<java.util.List<com.kemai.student.dto.PaperView>> papers() {
        requireStudent();
        return ApiResponse.ok(paperService.list(StpUtil.getLoginIdAsLong()));
    }

    @PostMapping("/papers/{id}/start")
    public ApiResponse<PracticeSessionView> startPaper(@PathVariable Long id) {
        requireStudent();
        return ApiResponse.ok(paperService.start(StpUtil.getLoginIdAsLong(), id));
    }

    @GetMapping("/exam-settings")
    public ApiResponse<com.kemai.student.dto.ExamSettingsView> examSettings() {
        requireStudent();
        return ApiResponse.ok(examSettingsService.get());
    }

    @GetMapping("/search")
    public ApiResponse<com.kemai.student.dto.StudentSearchView> search(@RequestParam String q) {
        requireStudent();
        return ApiResponse.ok(studentService.search(StpUtil.getLoginIdAsLong(), q));
    }

    @GetMapping("/recommendations")
    public ApiResponse<java.util.List<com.kemai.student.dto.RecommendationView>> recommendations() {
        requireStudent();
        return ApiResponse.ok(studentService.recommendations(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/report/export.csv")
    public org.springframework.http.ResponseEntity<byte[]> exportReport() {
        requireStudent();
        byte[] bytes = studentService.reportCsv(StpUtil.getLoginIdAsLong()).getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return org.springframework.http.ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=kemai-report.csv")
                .header("Content-Type", "text/csv; charset=UTF-8")
                .body(bytes);
    }

    @GetMapping("/report")
    public ApiResponse<com.kemai.student.dto.StudentReportView> report() {
        requireStudent();
        return ApiResponse.ok(studentService.report(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/assignments")
    public ApiResponse<java.util.List<com.kemai.parent.dto.StudentAssignmentView>> assignments() {
        requireStudent();
        return ApiResponse.ok(assignmentService.studentAssignments(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/history")
    public ApiResponse<java.util.List<com.kemai.student.dto.PracticeHistoryView>> history() {
        requireStudent();
        return ApiResponse.ok(assignmentService.history(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/notifications")
    public ApiResponse<java.util.List<com.kemai.student.dto.NotificationView>> notifications() {
        requireStudent();
        return ApiResponse.ok(assignmentService.notifications(StpUtil.getLoginIdAsLong()));
    }

    @PostMapping("/notifications/{id}/read")
    public ApiResponse<Void> readNotification(@PathVariable Long id) {
        requireStudent();
        assignmentService.markRead(StpUtil.getLoginIdAsLong(), id);
        return ApiResponse.ok("已读", null);
    }

    @GetMapping("/knowledge-points")
    public ApiResponse<java.util.List<com.kemai.student.dto.KnowledgePointView>> knowledgePoints() {
        requireStudent();
        return ApiResponse.ok(studentService.knowledgePoints());
    }

    @GetMapping("/atlas/maps")
    public ApiResponse<java.util.List<com.kemai.student.dto.MapGalleryItemView>> maps() {
        requireStudent();
        return ApiResponse.ok(studentService.mapGallery());
    }

    @GetMapping("/atlas/maps/{id}")
    public ApiResponse<com.kemai.student.dto.MapView> map(@PathVariable Long id) {
        requireStudent();
        return ApiResponse.ok(studentService.map(id));
    }

    @PostMapping("/wrong-items/{id}/mastery")
    public ApiResponse<Void> updateWrongMastery(@PathVariable Long id, @RequestBody java.util.Map<String, Object> body) {
        requireStudent();
        boolean mastered = Boolean.TRUE.equals(body.get("mastered"));
        studentService.updateWrongMastery(StpUtil.getLoginIdAsLong(), id, mastered);
        return ApiResponse.ok(mastered ? "已标记掌握" : "已撤销掌握", null);
    }

    @GetMapping("/wrong-items")
    public ApiResponse<java.util.List<com.kemai.student.dto.WrongItemView>> wrongItems() {
        requireStudent();
        return ApiResponse.ok(studentService.wrongItems(StpUtil.getLoginIdAsLong()));
    }

    @GetMapping("/sessions/active")
    public ApiResponse<PracticeSessionView> active(@RequestParam(defaultValue = "DAILY") String mode) {
        requireStudent();
        return ApiResponse.ok(studentService.activeSession(StpUtil.getLoginIdAsLong(), mode));
    }

    @PostMapping("/sessions")
    public ApiResponse<PracticeSessionView> start(@Valid @RequestBody(required = false) PracticeStartRequest request) {
        requireStudent();
        return ApiResponse.ok(studentService.start(StpUtil.getLoginIdAsLong(),
                request == null ? new PracticeStartRequest("DAILY", 5, null, null, null, null, null, null) : request));
    }

    @PostMapping("/sessions/{id}/answers")
    public ApiResponse<AnswerResult> answer(@PathVariable Long id, @Valid @RequestBody AnswerRequest request) {
        requireStudent();
        return ApiResponse.ok(studentService.answer(StpUtil.getLoginIdAsLong(), id, request));
    }

    @PostMapping("/sessions/{id}/complete")
    public ApiResponse<SessionSummary> complete(@PathVariable Long id) {
        requireStudent();
        return ApiResponse.ok(studentService.complete(StpUtil.getLoginIdAsLong(), id));
    }

    private void requireStudent() {
        if (!StpUtil.hasRole("STUDENT")) {
            throw new BusinessException("FORBIDDEN", "需要学生权限", HttpStatus.FORBIDDEN);
        }
    }
}