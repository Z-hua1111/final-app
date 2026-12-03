package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.xingqi.common.Result;
import com.xingqi.entity.Course;
import com.xingqi.mapper.CourseMapper;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    @Resource
    private CourseMapper courseMapper;

    @GetMapping
    public Result<List<Course>> list() {
        LambdaQueryWrapper<Course> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByAsc(Course::getId);
        return Result.ok(courseMapper.selectList(wrapper));
    }

    @GetMapping("/{id}")
    public Result<Course> detail(@PathVariable Long id) {
        Course course = courseMapper.selectById(id);
        if (course == null) {
            return Result.fail(404, "课程不存在");
        }
        return Result.ok(course);
    }
}
