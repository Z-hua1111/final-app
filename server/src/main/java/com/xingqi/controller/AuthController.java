package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.User;
import com.xingqi.mapper.UserMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Resource
    private UserMapper userMapper;

    /** 注册 */
    @PostMapping("/register")
    public Result<User> register(@RequestBody User user) {
        if (user.getPhone() == null || user.getPhone().isBlank()) {
            return Result.fail(400, "手机号不能为空");
        }
        if (user.getPassword() == null || user.getPassword().length() < 6) {
            return Result.fail(400, "密码至少 6 位");
        }
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, user.getPhone());
        if (userMapper.selectCount(wrapper) > 0) {
            return Result.fail(400, "该手机号已注册");
        }
        if (user.getNickname() == null || user.getNickname().isBlank()) {
            user.setNickname("用户" + user.getPhone().substring(Math.max(0, user.getPhone().length() - 4)));
        }
        user.setRole(0);
        user.setCreateTime(LocalDateTime.now());
        userMapper.insert(user);
        user.setPassword(null);
        return Result.ok(user);
    }

    /** 登录，返回 token + 用户信息 */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody User user) {
        if (user.getPhone() == null || user.getPassword() == null) {
            return Result.fail(400, "手机号和密码不能为空");
        }
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, user.getPhone())
                .eq(User::getPassword, user.getPassword());
        User dbUser = userMapper.selectOne(wrapper);
        if (dbUser == null) {
            return Result.fail(400, "手机号或密码错误");
        }
        dbUser.setPassword(null);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("token", UUID.randomUUID().toString().replace("-", ""));
        data.put("user", dbUser);
        return Result.ok(data);
    }
}
