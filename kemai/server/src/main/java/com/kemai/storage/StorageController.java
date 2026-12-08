package com.kemai.storage;

import cn.dev33.satoken.stp.StpUtil;
import com.kemai.common.ApiResponse;
import com.kemai.common.BusinessException;
import com.kemai.storage.mapper.FileMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class StorageController {

    private final StorageService storageService;
    private final FileMapper fileMapper;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @GetMapping("/ping")
    public ApiResponse<Map<String, String>> ping() throws Exception {
        storageService.ensureBucket();
        return ApiResponse.ok(Map.of("storage", "minio", "status", "UP"));
    }

    @PostMapping
    public ApiResponse<FileView> upload(@RequestParam("file") MultipartFile file) throws Exception {
        requireAdmin();
        if (file.isEmpty()) throw new BusinessException("EMPTY_FILE", "文件为空", HttpStatus.BAD_REQUEST);
        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String safeName = original.replaceAll("[^a-zA-Z0-9._-]", "_");
        String objectKey = "uploads/" + OffsetDateTime.now().format(DateTimeFormatter.ofPattern("yyyy/MM")) + "/"
                + UUID.randomUUID() + "-" + safeName;
        String sha256;
        try (InputStream in = file.getInputStream()) {
            sha256 = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(in.readAllBytes()));
        }
        try (InputStream in = file.getInputStream()) {
            storageService.put(objectKey, in, file.getSize(), file.getContentType());
        }
        FileRecord record = new FileRecord();
        record.setBucket("kemai-private");
        record.setObjectKey(objectKey);
        record.setOriginalName(original);
        record.setContentType(file.getContentType());
        record.setSizeBytes(file.getSize());
        record.setSha256(sha256);
        record.setUploadedBy(StpUtil.getLoginIdAsLong());
        record.setCreatedAt(OffsetDateTime.now());
        fileMapper.insert(record);
        return ApiResponse.ok("文件已上传", toView(record));
    }

    @GetMapping
    public ApiResponse<List<FileView>> list() throws Exception {
        requireAdmin();
        List<FileRecord> records = fileMapper.selectList(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<FileRecord>()
                .isNull(FileRecord::getDeletedAt)
                .orderByDesc(FileRecord::getCreatedAt)
                .last("limit 100"));
        return ApiResponse.ok(records.stream().map(this::toViewUnchecked).toList());
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) throws Exception {
        requireAdmin();
        FileRecord record = fileMapper.selectById(id);
        if (record == null || record.getDeletedAt() != null) {
            throw new BusinessException("FILE_NOT_FOUND", "文件不存在", HttpStatus.NOT_FOUND);
        }
        Long references = jdbcTemplate.queryForObject("""
                select (select count(*) from report_snapshots where pdf_file_id = ?)
                     + (select count(*) from historical_maps where image_file_id = ? or source_file_id = ?)
                     + (select count(*) from questions where image_file_ids @> to_jsonb(?::bigint))
                     + (select count(*) from questions q where exists (
                         select 1 from jsonb_each(q.option_image_ids) e,
                              jsonb_array_elements_text(e.value) v where v::bigint = ?
                       ))
                """, Long.class, id, id, id, id, id);
        if (references != null && references > 0) {
            throw new BusinessException("FILE_IN_USE", "文件仍被报告或地图引用，不能删除", HttpStatus.CONFLICT);
        }
        record.setDeletedAt(OffsetDateTime.now());
        fileMapper.updateById(record);
        try { storageService.remove(record.getObjectKey()); } catch (Exception ignored) { }
        return ApiResponse.ok("文件已删除", null);
    }

    @GetMapping("/public/{id}")
    public org.springframework.http.ResponseEntity<byte[]> publicFile(@PathVariable Long id) throws Exception {
        FileRecord record = fileMapper.selectById(id);
        if (record == null || record.getDeletedAt() != null || !isPubliclyReferenced(id)) {
            throw new BusinessException("FILE_NOT_FOUND", "文件不存在", HttpStatus.NOT_FOUND);
        }
        byte[] bytes;
        try (InputStream in = storageService.get(record.getObjectKey())) { bytes = in.readAllBytes(); }
        return org.springframework.http.ResponseEntity.ok()
                .header("Content-Type", record.getContentType() == null ? "application/octet-stream" : record.getContentType())
                .header("Cache-Control", "public, max-age=86400")
                .header("Content-Length", String.valueOf(bytes.length))
                .body(bytes);
    }

    @GetMapping("/{id}/url")
    public ApiResponse<Map<String, String>> url(@PathVariable Long id) throws Exception {
        requireAdmin();
        FileRecord record = fileMapper.selectById(id);
        if (record == null || record.getDeletedAt() != null) {
            throw new BusinessException("FILE_NOT_FOUND", "文件不存在", HttpStatus.NOT_FOUND);
        }
        return ApiResponse.ok(Map.of("id", String.valueOf(id), "url", storageService.presignedGet(record.getObjectKey())));
    }

    @GetMapping("/presign")
    public ApiResponse<Map<String, String>> presign(@RequestParam String key) throws Exception {
        requireAdmin();
        return ApiResponse.ok(Map.of("key", key, "url", storageService.presignedGet(key)));
    }

    private boolean isPubliclyReferenced(Long id) {
        Boolean referenced = jdbcTemplate.queryForObject("""
                select exists(
                    select 1 from questions q where q.image_file_ids @> to_jsonb(?::bigint)
                    union all
                    select 1 from questions q where exists (
                        select 1 from jsonb_each(q.option_image_ids) e,
                             jsonb_array_elements_text(e.value) v
                        where v::bigint = ?
                    )
                    union all
                    select 1 from historical_maps m where m.image_file_id = ? or m.source_file_id = ?
                )
                """, Boolean.class, id, id, id, id);
        return Boolean.TRUE.equals(referenced);
    }

    private FileView toView(FileRecord record) throws Exception {
        return new FileView(record.getId(), record.getOriginalName(), record.getContentType(),
                record.getSizeBytes(), record.getCreatedAt(), storageService.presignedGet(record.getObjectKey()));
    }

    private FileView toViewUnchecked(FileRecord record) {
        try {
            return toView(record);
        } catch (Exception e) {
            return new FileView(record.getId(), record.getOriginalName(), record.getContentType(),
                    record.getSizeBytes(), record.getCreatedAt(), null);
        }
    }

    private void requireAdmin() {
        if (!StpUtil.hasRole("ADMIN")) {
            throw new BusinessException("FORBIDDEN", "需要管理员权限", HttpStatus.FORBIDDEN);
        }
    }
}