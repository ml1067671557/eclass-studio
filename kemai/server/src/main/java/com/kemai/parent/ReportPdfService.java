package com.kemai.parent;

import com.kemai.common.BusinessException;
import com.kemai.parent.dto.WeeklyReportView;
import com.lowagie.text.*;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;

@Service
public class ReportPdfService {

    private final ReportService reportService;

    public ReportPdfService(ReportService reportService) {
        this.reportService = reportService;
    }

    public byte[] render(Long parentId, Long childId) {
        WeeklyReportView report = reportService.getWeeklyReport(parentId, childId);
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 48, 48, 48, 48);
            PdfWriter.getInstance(document, out);
            document.open();
            BaseFont baseFont = BaseFont.createFont("fonts/NotoSansSC-VF.ttf", BaseFont.IDENTITY_H, BaseFont.EMBEDDED);
            Font title = new Font(baseFont, 24, Font.BOLD);
            Font h2 = new Font(baseFont, 13, Font.BOLD);
            Font body = new Font(baseFont, 10, Font.NORMAL);
            Font muted = new Font(baseFont, 8, Font.NORMAL, new java.awt.Color(120, 110, 100));

            Map<String, Object> payload = report.payload();
            Map<String, Object> child = (Map<String, Object>) payload.get("child");
            Map<String, Object> stats = (Map<String, Object>) payload.get("stats");
            document.add(new Paragraph("课脉 KEMAI · 家长周报", muted));
            document.add(new Paragraph(String.valueOf(child.get("displayName")) + "的学习简报", title));
            document.add(new Paragraph(report.periodStart() + " 至 " + report.periodEnd(), muted));
            document.add(Chunk.NEWLINE);

            document.add(new Paragraph("这一周", h2));
            document.add(new Paragraph("作答 " + stats.get("attempts") + " 次 · 学习 " + stats.get("activeDays")
                    + " 天 · 正确率 " + stats.get("accuracy") + "% · 待复习 " + stats.get("wrong") + " 道", body));
            document.add(Chunk.NEWLINE);

            document.add(new Paragraph("这一周诊断", h2));
            document.add(new Paragraph(String.valueOf(payload.get("diagnosis")), body));
            document.add(Chunk.NEWLINE);

            List<Map<String, Object>> sections = (List<Map<String, Object>>) payload.get("sections");
            for (Map<String, Object> section : sections) {
                document.add(new Paragraph(String.valueOf(section.get("title")), h2));
                document.add(new Paragraph(String.valueOf(section.get("copy")), body));
                document.add(new Paragraph(" ", muted));
            }

            document.add(new Paragraph("这周可以做的三件事", h2));
            List<String> actions = (List<String>) payload.get("actions");
            for (int i = 0; i < actions.size(); i++) {
                document.add(new Paragraph((i + 1) + ". " + actions.get(i), body));
            }
            document.add(new Paragraph("由课脉生成 · 家长端周报", muted));
            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new BusinessException("REPORT_PDF_FAILED", "周报 PDF 生成失败：" + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}