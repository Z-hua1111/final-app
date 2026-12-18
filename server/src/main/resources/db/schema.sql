-- ============================================================
-- 星栖 · 流浪动物救助领养平台  数据库脚本 v2
-- 字段按前端 store/index.js 的数据模型设计，初始数据与界面完全一致
-- MySQL 8.0 | utf8mb4
-- 重建：mysql -uroot -p123456 < schema.sql
-- ============================================================

DROP DATABASE IF EXISTS xingqi;
CREATE DATABASE xingqi DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE xingqi;

-- ------------------------------------------------------------
-- 1. 用户
-- ------------------------------------------------------------
CREATE TABLE `user` (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  phone       VARCHAR(20)  NOT NULL COMMENT '手机号（登录账号）',
  password    VARCHAR(100) NOT NULL,
  nickname    VARCHAR(50)  DEFAULT NULL,
  avatar      VARCHAR(255) DEFAULT NULL,
  role        TINYINT      NOT NULL DEFAULT 0 COMMENT '0-普通用户 1-救助站 2-志愿者',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ------------------------------------------------------------
-- 2. 动物档案
-- ------------------------------------------------------------
CREATE TABLE animal (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  name        VARCHAR(50)  NOT NULL COMMENT '名字',
  emoji       VARCHAR(16)  DEFAULT NULL COMMENT '列表占位图标',
  bg          VARCHAR(120) DEFAULT NULL COMMENT '卡片渐变色',
  species     VARCHAR(20)  DEFAULT NULL COMMENT '猫/狗/其他',
  age         VARCHAR(20)  DEFAULT NULL,
  gender      VARCHAR(10)  DEFAULT NULL,
  fur         VARCHAR(20)  DEFAULT NULL COMMENT '毛色',
  temper      VARCHAR(30)  DEFAULT NULL COMMENT '性格',
  status      TINYINT      NOT NULL DEFAULT 0 COMMENT '0-待领养 1-医疗中 2-TNR完成 3-放归 4-已领养',
  loc         VARCHAR(100) DEFAULT NULL COMMENT '所在位置',
  finder      VARCHAR(50)  DEFAULT NULL COMMENT '发现人',
  found       VARCHAR(20)  DEFAULT NULL COMMENT '发现日期',
  org         VARCHAR(60)  DEFAULT NULL COMMENT '所属机构',
  intro       TEXT                  COMMENT '简介',
  cover       VARCHAR(255) DEFAULT NULL COMMENT '封面图',
  sterilized  TINYINT      NOT NULL DEFAULT 0 COMMENT '0-未绝育 1-已绝育',
  vaccinated  TINYINT      NOT NULL DEFAULT 0 COMMENT '0-未免疫 1-已免疫',
  timeline    TEXT                  COMMENT '救助时间轴，JSON 数组 [{d,t,x}]',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='动物档案表';

-- ------------------------------------------------------------
-- 3. 领养申请
-- ------------------------------------------------------------
CREATE TABLE application (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  animal_id   BIGINT       NOT NULL,
  user_id     BIGINT       NOT NULL,
  name        VARCHAR(50)  NOT NULL COMMENT '真实姓名',
  phone       VARCHAR(20)  NOT NULL,
  reason      TEXT,
  status      TINYINT      NOT NULL DEFAULT 0 COMMENT '0-待审核 1-通过 2-拒绝',
  remark      VARCHAR(300) DEFAULT NULL COMMENT '审核备注',
  review_time DATETIME     DEFAULT NULL COMMENT '审核时间',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_user (user_id),
  KEY idx_animal (animal_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='领养申请表';

-- ------------------------------------------------------------
-- 4. 地图点位（x/y 是假地图上的百分比坐标，lng/lat 留给真实地图）
-- ------------------------------------------------------------
CREATE TABLE point (
  id          BIGINT        NOT NULL AUTO_INCREMENT,
  x           INT           DEFAULT NULL COMMENT '地图横向百分比 0-100',
  y           INT           DEFAULT NULL COMMENT '地图纵向百分比 0-100',
  lng         DECIMAL(10,6) DEFAULT NULL COMMENT '经度（预留）',
  lat         DECIMAL(10,6) DEFAULT NULL COMMENT '纬度（预留）',
  emoji       VARCHAR(16)   DEFAULT NULL,
  color       VARCHAR(20)   DEFAULT NULL COMMENT '标记色',
  type        VARCHAR(20)   DEFAULT NULL COMMENT '紧急求助/固定投喂点/救助站/TNR 待抓捕/待领养',
  title       VARCHAR(80)   DEFAULT NULL,
  intro       TEXT                   COMMENT '点位描述',
  contact     VARCHAR(60)   DEFAULT NULL,
  photos      VARCHAR(500)  DEFAULT NULL COMMENT '现场照片路径，逗号分隔',
  animal_id   BIGINT        DEFAULT NULL COMMENT '关联动物',
  user_id     BIGINT        DEFAULT NULL COMMENT '上报人',
  create_time DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地图点位表';

-- ------------------------------------------------------------
-- 5. 科普文章
-- ------------------------------------------------------------
CREATE TABLE article (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  title       VARCHAR(120) NOT NULL,
  summary     VARCHAR(255) DEFAULT NULL,
  content     MEDIUMTEXT,
  cover       VARCHAR(255) DEFAULT NULL,
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科普文章表';

-- ------------------------------------------------------------
-- 6. 科普课堂
-- ------------------------------------------------------------
CREATE TABLE course (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  title       VARCHAR(120) NOT NULL,
  emoji       VARCHAR(16)  DEFAULT NULL,
  summary     VARCHAR(255) DEFAULT NULL,
  content     MEDIUMTEXT,
  cover       VARCHAR(255) DEFAULT NULL,
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科普课堂表';

-- ------------------------------------------------------------
-- 7. 收藏
-- ------------------------------------------------------------
CREATE TABLE favorite (
  id          BIGINT   NOT NULL AUTO_INCREMENT,
  user_id     BIGINT   NOT NULL,
  animal_id   BIGINT   NOT NULL,
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_animal (user_id, animal_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- ============================================================
-- 初始数据（与 store/index.js 完全一致）
-- ============================================================

INSERT INTO `user` (phone, password, nickname, role) VALUES
('13800000001', '123456', '演示用户', 0),
('13800000002', '123456', '星栖社区救助站', 1);

INSERT INTO animal
(name, emoji, bg, species, age, gender, fur, temper, status, loc, finder, found, org, intro, cover, sterilized, vaccinated, timeline) VALUES
('小橘','🐱','linear-gradient(135deg,#FFE0A3,#FFC966)','猫','3个月','公','橘白','亲人活泼',0,'七星区 · 七星路社区','志愿者 阿琳','2026-11-12','星栖社区救助站',
 '车棚下发现，右后腿轻微擦伤，已就医处理，由志愿者临时寄养，性格亲人适合家庭领养。','/static/pets/a1.jpg',0,1,
 '[{"d":"11-12","t":"发现上报","x":"居民王女士在车棚下发现，一键紧急速报，自动定位。"},{"d":"11-12","t":"志愿者接单","x":"志愿者阿琳接单，建立数字档案，初步检查轻微擦伤。"},{"d":"11-13","t":"就医记录","x":"合作宠物医院清创包扎，费用已由物资基金承担。"},{"d":"11-18","t":"疫苗驱虫","x":"完成首针猫三联与体内外驱虫。"},{"d":"11-23","t":"上架领养","x":"伤愈，状态更新为待领养。"}]'),

('豆豆','🐶','linear-gradient(135deg,#F5E6C8,#DCC49A)','狗','1岁','母','浅棕','温顺',1,'雁山区 · 师大南门','高校爱宠社','2026-11-20','高校爱宠社团',
 '前爪受伤正在住院观察，暂不开放领养，已发起笼子与狗粮物资求助。','/static/pets/a2.jpg',1,1,
 '[{"d":"11-20","t":"定点上报","x":"地图定点上报，标记紧急等级高。"},{"d":"11-20","t":"接单转运","x":"志愿者接送至合作医院。"},{"d":"11-21","t":"就医记录","x":"前爪骨裂打石膏，预计四周恢复。"},{"d":"11-25","t":"物资求助","x":"发起笼子与狗粮缺口，已收到 3 份捐赠。"}]'),

('芝麻','🐈‍⬛','linear-gradient(135deg,#D8D2C6,#AFA79A)','猫','2岁','公','黑色','慢热',2,'七星区 · 垃圾站旁','志愿者 老陈','2026-10-08','星栖社区救助站',
 '固定投喂点常驻猫，已完成 TNR 剪耳标记，术后恢复良好，已原址放归。','/static/pets/a3.jpg',1,1,
 '[{"d":"10-08","t":"发现上报","x":"投喂点巡查上报，标记 TNR 待抓捕。"},{"d":"10-11","t":"诱捕成功","x":"诱捕笼安全捕获，转运医院。"},{"d":"10-12","t":"TNR 绝育","x":"完成绝育，左耳剪耳标记。"},{"d":"10-16","t":"术后静养","x":"观察恢复良好。"},{"d":"10-20","t":"放归","x":"原址放归，持续投喂观察。"}]'),

('团子','🐰','linear-gradient(135deg,#F6E3E8,#E7BFCB)','其他','6个月','母','白色','安静',0,'秀峰区 · 榕湖社区','居民 李女士','2026-11-24','星栖社区救助站',
 '从弃养纸箱中救出，健康状态良好，已完成基础体检与驱虫。','/static/pets/a4.jpg',0,0,
 '[{"d":"11-24","t":"紧急上报","x":"垃圾桶旁发现被遗弃幼兔。"},{"d":"11-24","t":"接单救助","x":"志愿者接单带回寄养。"},{"d":"11-25","t":"基础体检","x":"体检健康，完成驱虫。"},{"d":"11-26","t":"上架领养","x":"档案录入完成，开放申请。"}]'),

('大黄','🐕','linear-gradient(135deg,#F9E2B6,#E8C373)','狗','4岁','公','土黄','稳重',3,'象山区 · 漓江绿地','救助站','2026-09-15','星栖社区救助站',
 '长期流浪，完成 TNR 后原址放归，由固定投喂点持续照看。','/static/pets/a5.jpg',1,1,
 '[{"d":"09-15","t":"救助站接收","x":"人流大区域转运观察。"},{"d":"09-22","t":"TNR 绝育","x":"绝育 + 剪耳标记。"},{"d":"10-01","t":"放归","x":"江边定点放归，建立投喂点。"}]');

INSERT INTO point (x, y, emoji, color, type, title, intro, contact, animal_id) VALUES
(24, 36, '🚨', '#E8604C', '紧急求助', '受伤猫咪上报点', '七星路车棚下橘猫后腿擦伤，已接单。', '王女士 138****2210', 1),
(62, 22, '🥣', '#F59331', '固定投喂点', '投喂点 · 师大南门', '每日 18:00 投喂，4 只猫稳定活动。', '高校爱宠社', 3),
(78, 58, '🏥', '#4B8FD6', '救助站', '合作宠物医院', '救助优惠价，已接诊 12 例。', '0773-8888****', 2),
(40, 70, '🏠', '#4B8FD6', '救助站', '星栖社区救助站', '寄养 8 只，缺猫粮 20kg、笼子 3 个。', '志愿者 老陈', 4),
(16, 60, '✂️', '#E8604C', 'TNR 待抓捕', 'TNR 待抓捕点', '垃圾站旁 2 只未绝育猫，周末诱捕。', '志愿者 阿琳', 3),
(86, 40, '🐾', '#3FA269', '待领养', '待领养展示点', '周末领养日，3 只猫狗可互动。', '社区居委会', 5);

INSERT INTO article (title, summary, content) VALUES
('盲目投喂的公共危害','定点、定时、适量，才是真正负责。',
 '无序投喂会污染环境、招引蚊虫鼠患，引发邻里矛盾；猫群聚集增加打架与传染病风险；投喂点靠近车道易发交通事故。正确做法是固定点位、固定时间、控制数量，配合 TNR 从源头控制。'),
('流浪动物伤人风险如何降低','保持距离、不徒手接触。',
 '遇到流浪猫狗应保持距离，不要直视、尖叫或奔跑。若被抓咬，立即用肥皂水冲洗伤口 15 分钟并就医接种疫苗。儿童尤其需要科普。'),
('TNR 相比抓捕安乐的人道优势','诱捕—绝育—剪耳—放归。',
 'TNR 通过绝育阻断繁殖链，剪耳标记避免重复捕捉。完整流程包括诱捕、绝育、剪耳、静养、原址放归与观察，每一步都应在档案中留痕。');

INSERT INTO course (title, emoji, summary, content) VALUES
('科学投喂 5 步法','🥣','定点 · 定时 · 适量 · 清理 · 记录','固定点位、固定时间、控制份量、吃完清理、做好记录。'),
('TNR 完整流程','✂️','诱捕 → 绝育 → 剪耳 → 静养 → 放归','提前三天定点喂食，第四天架笼诱捕；绝育后剪左耳标记，静养 3-7 天，原址放归并持续观察。'),
('外伤基础急救','🩹','止血 · 清创 · 固定 · 送医','先用干净纱布压迫止血，生理盐水冲洗创面，不要涂抹刺激性药物，简单固定后尽快送医。'),
('疫苗驱虫知识','💉','幼年免疫与定期驱虫','幼猫 8 周龄起接种猫三联，间隔 3-4 周共三针；体内驱虫幼年每月一次，成年每季度一次。');


-- ===== 物资互助（v2 追加） =====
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
('need', '碘伏 + 纱布', '各 5 份', '七星路救助点', 1, '志愿者 阿琳', '待对接', '外伤处理耗材告急，附近有货的请联系', NOW() - INTERVAL 10 MINUTE),
('need', '幼猫奶粉', '2 罐', '社区救助站', 0, '救助站 老陈', '已对接', '三只两周大的幼猫需要', NOW() - INTERVAL 2 HOUR),
('need', '笼子（大号）', '3 个', '师大南门', 1, '高校爱宠社', '待对接', '用于 TNR 诱捕周转', NOW() - INTERVAL 1 DAY),
('donate', '猫粮 10kg', '1 袋', '七星区 · 七星路', 0, '居民 李女士', '可自取', '开封一个月，猫吃不完', NOW() - INTERVAL 1 HOUR),
('donate', '旧猫窝', '2 件', '秀峰区 · 榕湖社区', 0, '志愿者 小周', '可自取', '清洗过，适合冬天垫窝', NOW() - INTERVAL 1 DAY);

