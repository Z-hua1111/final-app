package com.xingqi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 动物档案，字段与前端 store/index.js 的 animals 结构一一对应
 */
@Data
@TableName(value = "animal", autoResultMap = true)
public class Animal {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    /** 列表占位图标，如 🐱 */
    private String emoji;

    /** 卡片渐变背景 */
    private String bg;

    /** 猫 / 狗 / 其他 */
    private String species;

    private String age;

    private String gender;

    /** 毛色 */
    private String fur;

    /** 性格 */
    private String temper;

    /** 0-待领养 1-医疗中 2-TNR完成 3-放归 4-已领养 */
    private Integer status;

    /** 所在位置 */
    private String loc;

    /** 发现人 */
    private String finder;

    /** 发现日期 */
    private String found;

    /** 所属机构 */
    private String org;

    /** 简介 */
    private String intro;

    private String cover;

    private Integer sterilized;

    private Integer vaccinated;

    /** 救助时间轴：[{d,t,x}] */
    @TableField(typeHandler = JacksonTypeHandler.class)
    private List<Map<String, Object>> timeline;

    private LocalDateTime createTime;
}
