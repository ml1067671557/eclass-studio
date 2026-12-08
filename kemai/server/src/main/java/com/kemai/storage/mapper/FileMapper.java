package com.kemai.storage.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.kemai.storage.FileRecord;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FileMapper extends BaseMapper<FileRecord> {
}