package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Supply;
import com.xingqi.mapper.SupplyMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/supplies")
public class SupplyController {

    @Resource
    private SupplyMapper supplyMapper;

    /** 物资列表：kind = need / donate，不传则全部 */
    @GetMapping
    public Result<List<Supply>> list(@RequestParam(required = false) String kind) {
        LambdaQueryWrapper<Supply> wrapper = new LambdaQueryWrapper<>();
        if (kind != null && !kind.isBlank()) {
            wrapper.eq(Supply::getKind, kind);
        }
        wrapper.orderByDesc(Supply::getUrgent).orderByDesc(Supply::getId);
        return Result.ok(supplyMapper.selectList(wrapper));
    }

    /** 发布物资（求助或捐赠） */
    @PostMapping
    public Result<Supply> create(@RequestBody Supply supply) {
        if (supply.getTitle() == null || supply.getTitle().isBlank()) {
            return Result.fail(400, "请填写物资名称");
        }
        if (supply.getKind() == null || supply.getKind().isBlank()) {
            supply.setKind("need");
        }
        if (supply.getWho() == null || supply.getWho().isBlank()) {
            supply.setWho("匿名用户");
        }
        if (supply.getUrgent() == null) {
            supply.setUrgent(0);
        }
        supply.setStatus("need".equals(supply.getKind()) ? "待对接" : "可自取");
        supply.setCreateTime(LocalDateTime.now());
        supplyMapper.insert(supply);
        return Result.ok(supply);
    }

    /** 对接某条需求：状态改为已对接 */
    @PutMapping("/{id}/claim")
    public Result<Boolean> claim(@PathVariable Long id) {
        Supply supply = supplyMapper.selectById(id);
        if (supply == null) {
            return Result.fail(404, "该物资不存在");
        }
        LambdaUpdateWrapper<Supply> wrapper = new LambdaUpdateWrapper<>();
        wrapper.eq(Supply::getId, id).set(Supply::getStatus, "已对接");
        supplyMapper.update(null, wrapper);
        return Result.ok(true);
    }
}
