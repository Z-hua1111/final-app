package com.xingqi.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.xingqi.entity.ChatMessage;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ChatMessageMapper extends BaseMapper<ChatMessage> {
}
