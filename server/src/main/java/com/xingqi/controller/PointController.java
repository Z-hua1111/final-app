package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Point;
import com.xingqi.mapper.PointMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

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

    /** 用户上报过的全部点位，管理台用来做审核：没动物档案的就是待建档 */
    @GetMapping("/reported")
    public Result<List<Point>> reported() {
        LambdaQueryWrapper<Point> wrapper = new LambdaQueryWrapper<>();
        wrapper.isNotNull(Point::getUserId).orderByDesc(Point::getId);
        return Result.ok(pointMapper.selectList(wrapper));
    }

    /** 把点位挂到动物档案上，未建档就是 animalId 为空 */
    @PutMapping("/{id}/animal")
    public Result<Point> bindAnimal(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Point point = pointMapper.selectById(id);
        if (point == null) {
            return Result.fail(404, "点位不存在");
        }
        Long animalId = null;
        Object raw = body == null ? null : body.get("animalId");
        if (raw != null && !String.valueOf(raw).isBlank()) {
            try {
                animalId = Long.valueOf(String.valueOf(raw).replace("a", ""));
            } catch (NumberFormatException e) {
                return Result.fail(400, "档案编号不合法");
            }
        }
        // 用 update 包装器显式写 null，updateById 会忽略空值
        pointMapper.update(null, new LambdaUpdateWrapper<Point>()
                .eq(Point::getId, id)
                .set(Point::getAnimalId, animalId));
        return Result.ok(pointMapper.selectById(id));
    }

    /** 驳回上报：没有现场价值就直接删掉这条点位 */
    @DeleteMapping("/{id}")
    public Result<Void> remove(@PathVariable Long id) {
        Point point = pointMapper.selectById(id);
        if (point == null) {
            return Result.fail(404, "点位不存在");
        }
        pointMapper.deleteById(id);
        return Result.ok();
    }
}
