package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Animal;
import com.xingqi.mapper.AnimalMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/animals")
public class AnimalController {

    @Resource
    private AnimalMapper animalMapper;

    /** 动物列表，可按状态筛选：0-待领养 1-审核中 2-已领养 */
    @GetMapping
    public Result<List<Animal>> list(@RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<Animal> wrapper = new LambdaQueryWrapper<>();
        if (status != null) {
            wrapper.eq(Animal::getStatus, status);
        }
        // 按 id 升序，保证和前端原有展示顺序一致
        wrapper.orderByAsc(Animal::getId);
        return Result.ok(animalMapper.selectList(wrapper));
    }

    /** 动物详情 */
    @GetMapping("/{id}")
    public Result<Animal> detail(@PathVariable Long id) {
        Animal animal = animalMapper.selectById(id);
        if (animal == null) {
            return Result.fail(404, "动物不存在");
        }
        return Result.ok(animal);
    }
}
