package com.xingqi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("supply")
public class Supply {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** need-物资求助 donate-捐赠信息 */
    private String kind;

    private String title;

    private String qty;

    private String loc;

    /** 0-普通 1-紧急 */
    private Integer urgent;

    private String who;

    /** 待对接 / 已对接 / 可自取 */
    private String status;

    private String intro;

    private Long userId;

    private LocalDateTime createTime;
}
