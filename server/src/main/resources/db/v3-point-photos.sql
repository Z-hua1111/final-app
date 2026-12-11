-- ------------------------------------------------------------
-- v3：上报点位增加现场照片字段
-- 在已有 xingqi 库上执行；新建库时直接导入 schema.sql 即可，无需重复执行本脚本
-- ------------------------------------------------------------
USE xingqi;

ALTER TABLE point
    ADD COLUMN photos VARCHAR(500) DEFAULT NULL COMMENT '现场照片路径，逗号分隔' AFTER contact;
