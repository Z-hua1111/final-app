package com.xingqi;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 星栖 · 流浪动物救助领养平台 后端启动类
 * 启动后访问 http://localhost:8080/api/ping 验证
 */
@SpringBootApplication
@MapperScan("com.xingqi.mapper")
public class XingqiApplication {

    public static void main(String[] args) {
        SpringApplication.run(XingqiApplication.class, args);
    }
}
