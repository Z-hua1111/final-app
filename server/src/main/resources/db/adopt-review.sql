-- ------------------------------------------------------------
-- 领养申请审核闭环：补充审核备注与审核时间字段
-- 在已有 xingqi 库上执行；可重复执行，字段已存在时不会重复添加
-- ------------------------------------------------------------
USE xingqi;

SET @remark_exists = (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'application'
      AND COLUMN_NAME = 'remark'
);
SET @remark_sql = IF(
    @remark_exists = 0,
    'ALTER TABLE application ADD COLUMN remark VARCHAR(300) DEFAULT NULL COMMENT ''审核备注'' AFTER reason',
    'SELECT 1'
);
PREPARE remark_stmt FROM @remark_sql;
EXECUTE remark_stmt;
DEALLOCATE PREPARE remark_stmt;

SET @review_time_exists = (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'application'
      AND COLUMN_NAME = 'review_time'
);
SET @review_time_sql = IF(
    @review_time_exists = 0,
    'ALTER TABLE application ADD COLUMN review_time DATETIME DEFAULT NULL COMMENT ''审核时间'' AFTER status',
    'SELECT 1'
);
PREPARE review_time_stmt FROM @review_time_sql;
EXECUTE review_time_stmt;
DEALLOCATE PREPARE review_time_stmt;
