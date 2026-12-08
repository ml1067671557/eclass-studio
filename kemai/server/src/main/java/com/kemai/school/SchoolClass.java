package com.kemai.school;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@TableName("classes")
public class SchoolClass {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String grade;
    private String status;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}