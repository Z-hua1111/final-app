package com.xingqi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("visit_record")
public class VisitRecord {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long applicationId;

    /** 阶段：1周 / 1月 / 3月 */
    private String stage;

    /** 应打卡日期 */
    private LocalDate dueDate;

    /** 0-未开始 1-待打卡 2-已完成 */
    private Integer status;

    /** 近照地址列表（JSON 字符串，前端可传逗号分隔） */
    private String photoUrls;

    /** 近况说明 */
    private String content;

    /** 打卡时间 */
    private LocalDateTime visitTime;

    private LocalDateTime createTime;
}
