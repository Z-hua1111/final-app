package com.xingqi.controller;

import com.xingqi.common.Result;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 现场图片上传：文件保存到后端运行目录下的 uploads 文件夹，数据库只存访问路径。
 */
@RestController
@RequestMapping("/api")
public class UploadController {

    private static final Path UPLOAD_DIR = Paths.get("uploads").toAbsolutePath();
    private static final List<String> IMAGE_EXTENSIONS = List.of("jpg", "jpeg", "png", "webp", "gif");

    @PostMapping("/upload")
    public Result<Map<String, String>> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return Result.fail(400, "上传文件不能为空");
        }

        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String ext = "jpg";
        int dot = original.lastIndexOf('.');
        if (dot >= 0) {
            String candidate = original.substring(dot + 1).toLowerCase().replaceAll("[^a-z0-9]", "");
            if (IMAGE_EXTENSIONS.contains(candidate)) {
                ext = candidate;
            }
        }

        String filename = UUID.randomUUID().toString().replace("-", "") + "." + ext;
        Files.createDirectories(UPLOAD_DIR);
        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, UPLOAD_DIR.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        }

        return Result.ok(Map.of("url", "/uploads/" + filename));
    }
}
