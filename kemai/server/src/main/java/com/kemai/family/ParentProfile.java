package com.kemai.family;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Getter
@Setter
@TableName("parent_profiles")
public class ParentProfile {

    @TableId(value = "user_id", type = IdType.INPUT)
    private Long userId;
    private Boolean notificationWeekly;
    private String notificationChannel;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}