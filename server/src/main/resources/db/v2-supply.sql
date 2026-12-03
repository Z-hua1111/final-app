-- ============================================================
-- 增量脚本：物资互助表
-- 在已有 xingqi 库上执行，不会删数据
-- ============================================================
USE xingqi;

CREATE TABLE IF NOT EXISTS supply (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  kind        VARCHAR(10)  NOT NULL COMMENT 'need-物资求助 donate-捐赠信息',
  title       VARCHAR(80)  NOT NULL COMMENT '物资名称',
  qty         VARCHAR(30)  DEFAULT NULL COMMENT '数量',
  loc         VARCHAR(100) DEFAULT NULL COMMENT '位置',
  urgent      TINYINT      NOT NULL DEFAULT 0 COMMENT '0-普通 1-紧急',
  who         VARCHAR(50)  DEFAULT NULL COMMENT '发布人',
  status      VARCHAR(20)  NOT NULL DEFAULT '待对接' COMMENT '待对接/已对接/可自取',
  intro       VARCHAR(255) DEFAULT NULL COMMENT '补充说明',
  user_id     BIGINT       DEFAULT NULL,
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_kind (kind)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资互助表';

INSERT INTO supply (kind, title, qty, loc, urgent, who, status, intro, create_time) VALUES
('need', '碘伏 + 纱布', '各 5 份', '文一路救助点', 1, '志愿者 阿琳', '待对接', '外伤处理耗材告急，附近有货的请联系', NOW() - INTERVAL 10 MINUTE),
('need', '幼猫奶粉', '2 罐', '社区救助站', 0, '救助站 老陈', '已对接', '三只两周大的幼猫需要', NOW() - INTERVAL 2 HOUR),
('need', '笼子（大号）', '3 个', '高校南门', 1, '高校爱宠社', '待对接', '用于 TNR 诱捕周转', NOW() - INTERVAL 1 DAY),
('donate', '猫粮 10kg', '1 袋', '滨江区 · 江南大道', 0, '居民 李女士', '可自取', '开封一个月，猫吃不完', NOW() - INTERVAL 1 HOUR),
('donate', '旧猫窝', '2 件', '拱墅区 · 运河社区', 0, '志愿者 小周', '可自取', '清洗过，适合冬天垫窝', NOW() - INTERVAL 1 DAY);
