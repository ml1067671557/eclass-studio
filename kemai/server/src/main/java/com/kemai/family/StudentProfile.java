package com.kemai.family;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@TableName("student_profiles")
public class StudentProfile {

    @TableId(value = "user_id", type = IdType.INPUT)
    private Long userId;
    private Long classId;
    private Integer enrollmentYear;
    private Integer graduationYear;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}