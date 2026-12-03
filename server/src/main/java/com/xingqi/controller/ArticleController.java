package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Article;
import com.xingqi.mapper.ArticleMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    @Resource
    private ArticleMapper articleMapper;

    /** 文章列表（不返回正文，减小体积） */
    @GetMapping
    public Result<List<Article>> list() {
        LambdaQueryWrapper<Article> wrapper = new LambdaQueryWrapper<>();
        wrapper.select(Article::getId, Article::getTitle, Article::getSummary,
                        Article::getCover, Article::getCreateTime)
                .orderByAsc(Article::getId);
        return Result.ok(articleMapper.selectList(wrapper));
    }

    /** 文章详情（含正文） */
    @GetMapping("/{id}")
    public Result<Article> detail(@PathVariable Long id) {
        Article article = articleMapper.selectById(id);
        if (article == null) {
            return Result.fail(404, "文章不存在");
        }
        return Result.ok(article);
    }
}
