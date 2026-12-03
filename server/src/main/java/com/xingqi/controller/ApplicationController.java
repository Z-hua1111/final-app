package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Application;
import com.xingqi.entity.Animal;
import com.xingqi.mapper.ApplicationMapper;
import com.xingqi.mapper.AnimalMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Resource
    private ApplicationMapper applicationMapper;

    @Resource
    private AnimalMapper animalMapper;

    /** 提交领养申请 */
    @PostMapping
    public Result<Application> submit(@RequestBody Application application) {
        if (application.getAnimalId() == null || application.getUserId() == null) {
            return Result.fail(400, "动物ID和用户ID不能为空");
        }
        if (application.getName() == null || application.getName().isBlank()) {
            return Result.fail(400, "请填写真实姓名");
        }
        if (application.getPhone() == null || application.getPhone().isBlank()) {
            return Result.fail(400, "请填写联系电话");
        }
        Animal animal = animalMapper.selectById(application.getAnimalId());
        if (animal == null) {
            return Result.fail(404, "该动物不存在");
        }
        // 只有「待领养」(status = 0) 的动物可以申请，医疗中 / TNR / 已放归 / 已领养都不开放
        if (animal.getStatus() == null || animal.getStatus() != 0) {
            return Result.fail(400, "这只动物当前不开放领养");
        }
        application.setStatus(0);
        application.setCreateTime(LocalDateTime.now());
        applicationMapper.insert(application);
        return Result.ok(application);
    }

    /** 我的申请列表 */
    @GetMapping("/mine")
    public Result<List<Application>> mine(@RequestParam Long userId) {
        LambdaQueryWrapper<Application> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Application::getUserId, userId).orderByDesc(Application::getId);
        return Result.ok(applicationMapper.selectList(wrapper));
    }
}
