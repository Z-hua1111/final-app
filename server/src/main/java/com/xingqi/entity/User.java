package com.xingqi.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("`user`")
public class User {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 手机号，登录账号 */
    private String phone;

    private String password;

    private String nickname;

    private String avatar;

    /** 0-普通用户 1-救助站 */
    private Integer role;

    private LocalDateTime createTime;
}
