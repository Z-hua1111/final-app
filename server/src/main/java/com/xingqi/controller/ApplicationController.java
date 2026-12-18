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
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

        LambdaQueryWrapper<Application> duplicateWrapper = new LambdaQueryWrapper<>();
        duplicateWrapper.eq(Application::getUserId, application.getUserId())
                .eq(Application::getAnimalId, application.getAnimalId())
                .in(Application::getStatus, 0, 1);
        Long duplicateCount = applicationMapper.selectCount(duplicateWrapper);
        if (duplicateCount != null && duplicateCount > 0) {
            return Result.fail(400, "你已申请过这只动物，请勿重复提交");
        }

        application.setStatus(0);
        application.setCreateTime(LocalDateTime.now());
        applicationMapper.insert(application);
        return Result.ok(application);
    }

    /** 管理员审核领养申请：status=1 通过，status=2 拒绝 */
    @PutMapping("/{id}/review")
    public Result<Application> review(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Application application = applicationMapper.selectById(id);
        if (application == null) {
            return Result.fail(404, "申请不存在");
        }
        if (application.getStatus() != null && application.getStatus() != 0) {
            return Result.fail(400, "该申请已审核");
        }

        Object statusObj = body == null ? null : body.get("status");
        if (statusObj == null) {
            return Result.fail(400, "审核状态不能为空");
        }
        Integer reviewStatus;
        try {
            reviewStatus = Integer.valueOf(String.valueOf(statusObj));
        } catch (NumberFormatException e) {
            return Result.fail(400, "审核状态格式不正确");
        }
        if (reviewStatus != 1 && reviewStatus != 2) {
            return Result.fail(400, "审核状态只允许 1-通过 或 2-拒绝");
        }

        Object remarkObj = body == null ? null : body.get("remark");
        String remark = remarkObj == null ? null : String.valueOf(remarkObj).trim();
        if (remark != null && remark.isBlank()) {
            remark = null;
        }

        application.setStatus(reviewStatus);
        application.setRemark(remark);
        application.setReviewTime(LocalDateTime.now());
        applicationMapper.updateById(application);

        if (reviewStatus == 1) {
            Animal animal = animalMapper.selectById(application.getAnimalId());
            if (animal == null) {
                return Result.fail(404, "关联动物不存在");
            }
            if (animal.getStatus() != null && animal.getStatus() == 4) {
                return Result.fail(400, "该动物已经被领养");
            }
            animal.setStatus(4);
            animalMapper.updateById(animal);
        }

        return Result.ok(application);
    }

    /** 管理员查看全部领养申请，可按状态筛选；同时返回动物名称 */
    @GetMapping("/list")
    public Result<List<Map<String, Object>>> list(@RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<Application> wrapper = new LambdaQueryWrapper<>();
        if (status != null) {
            wrapper.eq(Application::getStatus, status);
        }
        wrapper.orderByDesc(Application::getId);
        List<Application> applications = applicationMapper.selectList(wrapper);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Application application : applications) {
            result.add(buildItem(application));
        }
        return Result.ok(result);
    }

    /** 我的申请列表 */
    @GetMapping("/mine")
    public Result<List<Map<String, Object>>> mine(@RequestParam Long userId) {
        LambdaQueryWrapper<Application> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Application::getUserId, userId).orderByDesc(Application::getId);
        List<Application> applications = applicationMapper.selectList(wrapper);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Application application : applications) {
            result.add(buildItem(application));
        }
        return Result.ok(result);
    }

    private Map<String, Object> buildItem(Application application) {
        Map<String, Object> item = new HashMap<>();
        item.put("id", application.getId());
        item.put("animalId", application.getAnimalId());
        item.put("userId", application.getUserId());
        item.put("name", application.getName());
        item.put("phone", application.getPhone());
        item.put("reason", application.getReason());
        item.put("status", application.getStatus());
        item.put("remark", application.getRemark());
        item.put("reviewTime", application.getReviewTime());
        item.put("createTime", application.getCreateTime());

        Animal animal = application.getAnimalId() == null ? null : animalMapper.selectById(application.getAnimalId());
        item.put("animalName", animal == null ? null : animal.getName());
        return item;
    }
}
