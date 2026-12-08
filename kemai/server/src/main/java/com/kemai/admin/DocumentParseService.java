package com.kemai.admin;

import com.kemai.common.BusinessException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class DocumentParseService {

    public String extract(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("FILE_REQUIRED", "请选择 Word 或 PDF 文件", HttpStatus.BAD_REQUEST);
        }
        if (file.getSize() > 20L * 1024 * 1024) {
            throw new BusinessException("FILE_TOO_LARGE", "文件不能超过 20MB", HttpStatus.BAD_REQUEST);
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        try {
            if (name.endsWith(".docx")) return extractDocx(file.getInputStream());
            if (name.endsWith(".pdf")) return extractPdf(file.getInputStream());
            throw new BusinessException("UNSUPPORTED_FILE", "目前支持 .docx 和 .pdf", HttpStatus.BAD_REQUEST);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException("DOCUMENT_PARSE_FAILED", "文档解析失败：" + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    private String extractDocx(InputStream input) throws Exception {
        try (XWPFDocument document = new XWPFDocument(input); XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {
            String text = extractor.getText();
            return normalize(text);
        }
    }

    private String extractPdf(InputStream input) throws Exception {
        try (PDDocument document = Loader.loadPDF(input.readAllBytes())) {
            String text = new PDFTextStripper().getText(document);
            return normalize(text);
        }
    }

    private String normalize(String text) {
        if (text == null) return "";
        return text.replace("\r\n", "\n").replaceAll("\n{3,}", "\n\n").trim();
    }
}