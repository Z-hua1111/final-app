package com.xingqi.controller;

import com.xingqi.common.Result;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * 健康检查：启动后先访问这个地址，确认服务和数据库都通了
 */
@RestController
@RequestMapping("/api")
public class HealthController {

    @Resource
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/ping")
    public Result<Map<String, Object>> ping() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("service", "xingqi-server");
        data.put("time", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        try {
            Integer n = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM animal", Integer.class);
            data.put("db", "connected");
            data.put("animalCount", n);
        } catch (Exception e) {
            data.put("db", "error: " + e.getMessage());
        }
        return Result.ok(data);
    }
}
