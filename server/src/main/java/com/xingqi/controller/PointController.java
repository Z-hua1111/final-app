package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Point;
import com.xingqi.mapper.PointMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/points")
public class PointController {

    @Resource
    private PointMapper pointMapper;

    /** 地图点位列表，可按类型筛选 */
    @GetMapping
    public Result<List<Point>> list(@RequestParam(required = false) String type) {
        LambdaQueryWrapper<Point> wrapper = new LambdaQueryWrapper<>();
        if (type != null && !type.isBlank()) {
            wrapper.eq(Point::getType, type);
        }
        wrapper.orderByAsc(Point::getId);
        return Result.ok(pointMapper.selectList(wrapper));
    }

    /** 我上报的点位（按用户查，新的在前） */
    @GetMapping("/mine")
    public Result<List<Point>> mine(@RequestParam Long userId) {
        LambdaQueryWrapper<Point> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Point::getUserId, userId).orderByDesc(Point::getId);
        return Result.ok(pointMapper.selectList(wrapper));
    }

    /** 上报新点位 */
    @PostMapping
    public Result<Point> create(@RequestBody Point point) {
        if (point.getTitle() == null || point.getTitle().isBlank()) {
            return Result.fail(400, "点位名称不能为空");
        }
        if (point.getX() == null || point.getY() == null) {
            return Result.fail(400, "坐标不能为空");
        }
        if (point.getType() == null || point.getType().isBlank()) {
            point.setType("固定投喂点");
        }
        if (point.getEmoji() == null || point.getEmoji().isBlank()) {
            point.setEmoji("📍");
        }
        if (point.getColor() == null || point.getColor().isBlank()) {
            point.setColor("#F59331");
        }
        point.setCreateTime(LocalDateTime.now());
        pointMapper.insert(point);
        return Result.ok(point);
    }
}
