package com.kemai.admin;

import cn.hutool.json.JSONUtil;
import com.alibaba.excel.EasyExcel;
import com.kemai.admin.dto.ImportBatchView;
import com.kemai.admin.dto.ImportPreviewView;
import com.kemai.admin.dto.QuestionImportRow;
import com.kemai.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.DigestUtils;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.sql.PreparedStatement;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class QuestionImportService {

    private static final List<String> TYPES = List.of("SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE");

    private final JdbcTemplate jdbcTemplate;

    public List<String> csvHeaders(InputStream input) {
        try (CSVParser parser = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).build()
                .parse(new InputStreamReader(input, StandardCharsets.UTF_8))) {
            return parser.getHeaderNames();
        } catch (Exception e) {
            throw new BusinessException("CSV_IMPORT_FAILED", "CSV 表头解析失败：" + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    public List<String> excelHeaders(InputStream input) {
        try {
            List<Map<Integer, String>> data = EasyExcel.read(input).sheet().doReadSync();
            if (data.isEmpty()) return List.of();
            Map<Integer, String> header = data.get(0);
            return header.values().stream().map(v -> v == null ? "" : v).toList();
        } catch (Exception e) {
            throw new BusinessException("EXCEL_IMPORT_FAILED", "Excel 表头解析失败：" + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    public List<QuestionImportRow> parseCsv(InputStream input) {
        return parseCsv(input, Map.of());
    }

    public List<QuestionImportRow> parseCsv(InputStream input, Map<String, String> mapping) {
        try (CSVParser parser = CSVFormat.DEFAULT.builder()
                .setHeader().setSkipHeaderRecord(true).build()
                .parse(new InputStreamReader(input, StandardCharsets.UTF_8))) {
            requireHeaders(parser.getHeaderNames(), mapping);
            List<QuestionImportRow> rows = new ArrayList<>();
            for (CSVRecord record : parser) {
                List<Long> kpIds = new ArrayList<>();
                String kp = csvMapped(record, mapping, "knowledgePointIds");
                if (kp != null && !kp.isBlank()) {
                    for (String part : kp.split(",")) if (!part.isBlank()) kpIds.add(Long.parseLong(part.trim()));
                }
                String difficulty = csvMapped(record, mapping, "difficulty");
                rows.add(new QuestionImportRow(
                        csvMapped(record, mapping, "type"), csvMapped(record, mapping, "stem"),
                        JSONUtil.toBean(csvMapped(record, mapping, "options"), Map.class),
                        JSONUtil.toList(csvMapped(record, mapping, "correctAnswers"), String.class),
                        csvMapped(record, mapping, "explanation"), csvMapped(record, mapping, "material"),
                        csvMapped(record, mapping, "source"),
                        difficulty == null || difficulty.isBlank() ? 3 : Integer.parseInt(difficulty),
                        csvMapped(record, mapping, "grade"), kpIds,
                        csvMapped(record, mapping, "sourceUrl"), csvMapped(record, mapping, "sourceSite"),
                        csvMapped(record, mapping, "licenseNote"), intOrNull(csvMapped(record, mapping, "examYear")),
                        csvMapped(record, mapping, "examRegion"), intOrDefault(csvMapped(record, mapping, "duplicateCount"), 1),
                        csvMapped(record, mapping, "knowledgeExtension")));
            }
            return rows;
        } catch (Exception e) {
            throw new BusinessException("CSV_IMPORT_FAILED", "CSV 解析失败：" + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    public List<QuestionImportRow> parseExcel(InputStream input) {
        return parseExcel(input, Map.of());
    }

    public List<QuestionImportRow> parseExcel(InputStream input, Map<String, String> mapping) {
        try {
            List<Map<Integer, String>> data = EasyExcel.read(input).sheet().doReadSync();
            List<QuestionImportRow> rows = new ArrayList<>();
            if (data.isEmpty()) return rows;
            Map<Integer, String> header = data.get(0);
            requireHeaders(new ArrayList<>(header.values()), mapping);
            for (int i = 1; i < data.size(); i++) {
                Map<Integer, String> r = data.get(i);
                String stem = excelValue(r, header, mapping, "stem");
                if (stem == null || stem.isBlank()) continue;
                List<Long> kpIds = new ArrayList<>();
                String kp = excelValue(r, header, mapping, "knowledgePointIds");
                if (kp != null && !kp.isBlank()) {
                    for (String part : kp.split(",")) if (!part.isBlank()) kpIds.add(Long.parseLong(part.trim()));
                }
                String difficulty = excelValue(r, header, mapping, "difficulty");
                rows.add(new QuestionImportRow(excelValue(r, header, mapping, "type"), stem,
                        JSONUtil.toBean(excelValue(r, header, mapping, "options"), Map.class),
                        JSONUtil.toList(excelValue(r, header, mapping, "correctAnswers"), String.class),
                        excelValue(r, header, mapping, "explanation"), excelValue(r, header, mapping, "material"),
                        excelValue(r, header, mapping, "source"),
                        difficulty == null || difficulty.isBlank() ? 3 : Integer.parseInt(difficulty),
                        excelValue(r, header, mapping, "grade"), kpIds,
                        excelValue(r, header, mapping, "sourceUrl"), excelValue(r, header, mapping, "sourceSite"),
                        excelValue(r, header, mapping, "licenseNote"), intOrNull(excelValue(r, header, mapping, "examYear")),
                        excelValue(r, header, mapping, "examRegion"), intOrDefault(excelValue(r, header, mapping, "duplicateCount"), 1),
                        excelValue(r, header, mapping, "knowledgeExtension")));
            }
            return rows;
        } catch (Exception e) {
            throw new BusinessException("EXCEL_IMPORT_FAILED", "Excel 解析失败：" + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    private String csvMapped(CSVRecord record, Map<String, String> mapping, String field) {
        String source = mapping == null ? field : mapping.getOrDefault(field, field);
        return source != null && record.isMapped(source) ? record.get(source) : null;
    }

    private String excelValue(Map<Integer, String> row, Map<Integer, String> header, Map<String, String> mapping, String field) {
        String wanted = mapping == null ? null : mapping.get(field);
        if (wanted != null && !wanted.isBlank()) {
            for (Map.Entry<Integer, String> entry : header.entrySet()) {
                if (wanted.equalsIgnoreCase(entry.getValue())) return row.get(entry.getKey());
            }
        }
        // If the file already uses canonical headers, use them; otherwise fall back to the template order.
        for (Map.Entry<Integer, String> entry : header.entrySet()) {
            if (field.equalsIgnoreCase(entry.getValue())) return row.get(entry.getKey());
        }
        int fallback = switch (field) {
            case "type" -> 0; case "stem" -> 1; case "options" -> 2; case "correctAnswers" -> 3;
            case "explanation" -> 4; case "material" -> 5; case "source" -> 6; case "difficulty" -> 7;
            case "grade" -> 8; case "knowledgePointIds" -> 9; case "sourceUrl" -> 10;
            case "sourceSite" -> 11; case "licenseNote" -> 12; default -> -1;
        };
        return fallback < 0 ? null : row.get(fallback);
    }

    private void requireHeaders(List<String> headers, Map<String, String> mapping) {
        List<String> required = List.of("type", "stem", "options", "correctAnswers", "explanation", "source", "grade", "knowledgePointIds");
        for (String field : required) {
            String mapped = mapping == null ? null : mapping.get(field);
            boolean present = mapped != null && !mapped.isBlank() && headers.stream().anyMatch(h -> h != null && h.equalsIgnoreCase(mapped));
            if (!present && headers.stream().noneMatch(h -> h != null && h.equalsIgnoreCase(field))) {
                throw new BusinessException("IMPORT_HEADER_MISSING",
                        "表头缺少必填列：" + field + "。请下载模板并保留固定表头。", HttpStatus.BAD_REQUEST);
            }
        }
    }

    private Integer intOrNull(String value) {
        if (value == null || value.isBlank()) return null;
        try { return Integer.parseInt(value.trim()); }
        catch (NumberFormatException e) { throw new BusinessException("IMPORT_NUMBER_INVALID", "数字字段格式不正确：" + value, HttpStatus.BAD_REQUEST); }
    }

    private Integer intOrDefault(String value, int fallback) {
        Integer parsed = intOrNull(value);
        return parsed == null ? fallback : parsed;
    }

    public ImportPreviewView preview(List<QuestionImportRow> rows) {
        if (rows == null || rows.isEmpty()) throw new BusinessException("EMPTY_IMPORT", "没有要导入的题目", HttpStatus.BAD_REQUEST);
        List<ImportPreviewView.Row> result = new ArrayList<>();
        List<ImportPreviewView.Error> errors = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        int valid = 0, invalid = 0, duplicates = 0;
        for (int i = 0; i < rows.size(); i++) {
            QuestionImportRow row = rows.get(i);
            int rowNumber = i + 1;
            String error = validate(row);
            if (error != null) {
                invalid++;
                errors.add(new ImportPreviewView.Error(rowNumber, error));
                result.add(new ImportPreviewView.Row(rowNumber, "INVALID", error, row));
                continue;
            }
            String fp = fingerprint(row.stem());
            Long exists = jdbcTemplate.queryForObject("select count(*) from questions where fingerprint = ?", Long.class, fp);
            if ((exists != null && exists > 0) || seen.contains(fp)) {
                duplicates++;
                String msg = "疑似重复题：题干与已有题目相同";
                errors.add(new ImportPreviewView.Error(rowNumber, msg));
                result.add(new ImportPreviewView.Row(rowNumber, "DUPLICATE", msg, row));
                continue;
            }
            seen.add(fp);
            valid++;
            result.add(new ImportPreviewView.Row(rowNumber, "VALID", "", row));
        }
        return new ImportPreviewView(rows.size(), valid, invalid, duplicates, result, errors);
    }

    @Transactional
    public long commit(String fileName, List<QuestionImportRow> rows, Long operatorId) {
        if (rows == null || rows.isEmpty()) throw new BusinessException("EMPTY_IMPORT", "没有要导入的题目", HttpStatus.BAD_REQUEST);
        ImportPreviewView parsed = preview(rows);
        List<QuestionImportRow> validRows = parsed.rows().stream()
                .filter(r -> "VALID".equals(r.status())).map(ImportPreviewView.Row::data).toList();
        KeyHolder batchKey = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement("""
                    insert into import_batches (file_name, operator_id, total_rows, imported_rows, failed_rows, status, errors)
                    values (?, ?, ?, 0, ?, 'IMPORTING', cast(? as jsonb))
                    """, new String[]{"id"});
            ps.setString(1, fileName);
            if (operatorId == null) ps.setObject(2, null); else ps.setLong(2, operatorId);
            ps.setInt(3, parsed.total());
            ps.setInt(4, parsed.invalid() + parsed.duplicates());
            ps.setString(5, JSONUtil.toJsonStr(parsed.errors()));
            return ps;
        }, batchKey);
        long batchId = batchKey.getKey().longValue();
        int imported = 0;
        for (QuestionImportRow row : validRows) {
            String type = row.type().toUpperCase();
            String fp = fingerprint(row.stem());
            KeyHolder kh = new GeneratedKeyHolder();
            jdbcTemplate.update(connection -> {
                PreparedStatement ps = connection.prepareStatement("""
                        insert into questions
                            (question_type, stem, options, correct_answers, explanation, material, source, difficulty, grade,
                             status, fingerprint, source_url, source_site, license_note, exam_year, exam_region,
                             duplicate_count, knowledge_extension, review_status, version, import_batch_id)
                        values (?, ?, cast(? as jsonb), cast(? as jsonb), ?, ?, ?, ?, ?, 'DRAFT', ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', 1, ?)
                        """, new String[]{"id"});
                ps.setString(1, type);
                ps.setString(2, row.stem().trim());
                ps.setString(3, JSONUtil.toJsonStr(row.options() == null ? Map.of() : row.options()));
                ps.setString(4, JSONUtil.toJsonStr(row.correctAnswers() == null ? List.of() : row.correctAnswers()));
                ps.setString(5, row.explanation());
                ps.setString(6, row.material());
                ps.setString(7, row.source());
                ps.setInt(8, row.difficulty() == null ? 3 : Math.max(1, Math.min(5, row.difficulty())));
                ps.setString(9, row.grade());
                ps.setString(10, fp);
                ps.setString(11, row.sourceUrl());
                ps.setString(12, row.sourceSite());
                ps.setString(13, row.licenseNote());
                if (row.examYear() == null) ps.setObject(14, null); else ps.setInt(14, row.examYear());
                ps.setString(15, row.examRegion());
                ps.setInt(16, row.duplicateCount() == null ? 1 : Math.max(1, row.duplicateCount()));
                ps.setString(17, row.knowledgeExtension());
                ps.setLong(18, batchId);
                return ps;
            }, kh);
            long id = kh.getKey().longValue();
            if (row.knowledgePointIds() != null) {
                for (Long kpId : row.knowledgePointIds()) {
                    jdbcTemplate.update("insert into question_knowledge_points (question_id, knowledge_point_id) values (?, ?) on conflict do nothing", id, kpId);
                }
            }
            jdbcTemplate.update("""
                    insert into question_versions (question_id, version, snapshot, editor_id)
                    values (?, 1, cast(? as jsonb), ?)
                    """, id, versionSnapshot(id), operatorId);
            imported++;
        }
        String status = imported == 0 ? "FAILED" : "COMPLETED";
        jdbcTemplate.update("update import_batches set imported_rows = ?, failed_rows = ?, status = ? where id = ?",
                imported, parsed.total() - imported, status, batchId);
        return batchId;
    }

    public List<ImportBatchView> batches() {
        return jdbcTemplate.query("""
                select id, file_name, total_rows, imported_rows, failed_rows, status, created_at
                from import_batches order by id desc limit 30
                """, (rs, i) -> new ImportBatchView(rs.getLong("id"), rs.getString("file_name"),
                rs.getInt("total_rows"), rs.getInt("imported_rows"), rs.getInt("failed_rows"),
                rs.getString("status"), rs.getObject("created_at", OffsetDateTime.class)));
    }

    @Transactional
    public int rollback(Long batchId) {
        int archived = jdbcTemplate.update("""
                update questions set status = 'ARCHIVED', review_status = 'ARCHIVED', updated_at = now()
                where import_batch_id = ? and status <> 'ARCHIVED'
                """, batchId);
        jdbcTemplate.update("update import_batches set status = 'ROLLED_BACK', rolled_back_at = now() where id = ?", batchId);
        return archived;
    }

    public int importCsv(InputStream input) {
        return importedCount(commit(null, parseCsv(input), null));
    }

    public int importExcel(InputStream input) {
        return importedCount(commit(null, parseExcel(input), null));
    }

    public int importedCount(long batchId) {
        Integer count = jdbcTemplate.queryForObject("select imported_rows from import_batches where id = ?", Integer.class, batchId);
        return count == null ? 0 : count;
    }

    private String validate(QuestionImportRow row) {
        if (row == null) return "空行";
        if (row.stem() == null || row.stem().isBlank()) return "题干不能为空";
        String type = row.type() == null ? "" : row.type().toUpperCase();
        if (!TYPES.contains(type)) return "不支持的题型：" + (row.type() == null ? "空" : row.type());
        if (row.options() == null || row.options().size() < 2) return "选择题至少需要两个选项";
        if (row.correctAnswers() == null || row.correctAnswers().isEmpty()) return "必须设置正确答案";
        if (row.explanation() == null || row.explanation().trim().length() < 20) return "解析至少 20 字，需说明正确答案依据与易错点";
        if (row.source() == null || row.source().isBlank()) return "来源不能为空，请填写原创/授权来源";
        if (row.knowledgePointIds() == null || row.knowledgePointIds().isEmpty()) return "至少选择一个知识点";
        if (!row.options().keySet().containsAll(row.correctAnswers())) return "正确答案不在选项中";
        if ("SINGLE_CHOICE".equals(type) && row.correctAnswers().size() > 1) return "单选题只能有一个正确答案";
        if ("TRUE_FALSE".equals(type)) {
            if (!row.options().keySet().containsAll(List.of("T", "F"))) return "判断题选项必须是 T/F";
            if (row.correctAnswers().size() != 1) return "判断题只能有一个答案";
        }
        return null;
    }

    private String fingerprint(String stem) {
        String normalized = stem.trim().toLowerCase().replaceAll("\\s+", "");
        return DigestUtils.md5DigestAsHex(normalized.getBytes(StandardCharsets.UTF_8));
    }

    private String versionSnapshot(Long id) {
        Map<String, Object> row = jdbcTemplate.queryForMap("select * from questions where id = ?", id);
        return JSONUtil.toJsonStr(row);
    }

    private String cell(CSVRecord record, String name) {
        return record.isMapped(name) ? record.get(name) : null;
    }
    private String cell(Map<Integer, String> row, int index) {
        return row == null ? null : row.get(index);
    }
}