package com.kemai.storage;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@TableName("files")
public class FileRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String bucket;
    private String objectKey;
    private String originalName;
    private String contentType;
    private Long sizeBytes;
    private String sha256;
    private Long uploadedBy;
    private OffsetDateTime createdAt;
    private OffsetDateTime deletedAt;
}