package com.kemai.family;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@TableName("parent_student_bindings")
public class ParentStudentBinding {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long parentId;
    private Long studentId;
    private String relation;
    private Long boundBy;
    private OffsetDateTime boundAt;
    private OffsetDateTime unboundAt;
    private Long unboundBy;
    private String unboundReason;
}