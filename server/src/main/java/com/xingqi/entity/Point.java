package com.xingqi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 地图点位。x/y 是假地图上的百分比坐标，lng/lat 为将来接真实地图预留
 */
@Data
@TableName("point")
public class Point {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Integer x;

    private Integer y;

    private BigDecimal lng;

    private BigDecimal lat;

    private String emoji;

    private String color;

    /** 紧急求助/固定投喂点/救助站/TNR 待抓捕/待领养 */
    private String type;

    private String title;

    private String intro;

    private String contact;

    /** 现场照片路径，多张用英文逗号分隔 */
    private String photos;

    private Long animalId;

    private Long userId;

    private LocalDateTime createTime;
}
