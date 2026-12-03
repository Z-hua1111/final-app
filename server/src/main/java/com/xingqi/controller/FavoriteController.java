package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Favorite;
import com.xingqi.mapper.FavoriteMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    @Resource
    private FavoriteMapper favoriteMapper;

    /** 我的收藏：只返回动物 id 列表，前端自己匹配档案 */
    @GetMapping("/mine")
    public Result<List<Long>> mine(@RequestParam Long userId) {
        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getUserId, userId).orderByDesc(Favorite::getId);
        List<Long> ids = favoriteMapper.selectList(wrapper)
                .stream().map(Favorite::getAnimalId).collect(Collectors.toList());
        return Result.ok(ids);
    }

    /** 收藏（重复收藏不报错，直接返回成功） */
    @PostMapping
    public Result<Boolean> add(@RequestBody Favorite favorite) {
        if (favorite.getUserId() == null || favorite.getAnimalId() == null) {
            return Result.fail(400, "参数不完整");
        }
        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getUserId, favorite.getUserId())
                .eq(Favorite::getAnimalId, favorite.getAnimalId());
        if (favoriteMapper.selectCount(wrapper) > 0) {
            return Result.ok(true);
        }
        favorite.setCreateTime(LocalDateTime.now());
        favoriteMapper.insert(favorite);
        return Result.ok(true);
    }

    /** 取消收藏 */
    @DeleteMapping
    public Result<Boolean> remove(@RequestParam Long userId, @RequestParam Long animalId) {
        LambdaQueryWrapper<Favorite> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Favorite::getUserId, userId).eq(Favorite::getAnimalId, animalId);
        favoriteMapper.delete(wrapper);
        return Result.ok(true);
    }
}
