package com.xingqi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("application")
public class Application {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long animalId;

    private Long userId;

    private String name;

    private String phone;

    private String reason;

    /** 0-待审核 1-通过 2-拒绝 */
    private Integer status;

    /** 审核备注 */
    private String remark;

    /** 审核时间 */
    private LocalDateTime reviewTime;

    private LocalDateTime createTime;
}
