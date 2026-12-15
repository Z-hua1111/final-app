package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Animal;
import com.xingqi.mapper.AnimalMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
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

    /** 建档：志愿者/机构处理上报时，为动物新建一份档案 */
    @PostMapping
    public Result<Animal> create(@RequestBody Animal animal) {
        if (animal.getName() == null || animal.getName().isBlank()) {
            return Result.fail(400, "动物名字不能为空");
        }
        if (animal.getSpecies() == null || animal.getSpecies().isBlank()) {
            animal.setSpecies("其他");
        }
        if (animal.getEmoji() == null || animal.getEmoji().isBlank()) {
            animal.setEmoji(defaultEmoji(animal.getSpecies()));
        }
        if (animal.getBg() == null || animal.getBg().isBlank()) {
            animal.setBg("linear-gradient(135deg,#FFE0A3,#FFC531)");
        }
        if (animal.getStatus() == null) {
            animal.setStatus(0);
        }
        if (animal.getSterilized() == null) {
            animal.setSterilized(0);
        }
        if (animal.getVaccinated() == null) {
            animal.setVaccinated(0);
        }
        // id 交给数据库自增，避免前端传值覆盖已有档案
        animal.setId(null);
        animal.setCreateTime(LocalDateTime.now());
        animalMapper.insert(animal);
        return Result.ok(animal);
    }

    private String defaultEmoji(String species) {
        if ("猫".equals(species)) {
            return "🐱";
        }
        if ("狗".equals(species)) {
            return "🐶";
        }
        return "🐾";
    }
}
