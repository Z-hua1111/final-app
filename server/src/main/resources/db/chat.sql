USE xingqi;

CREATE TABLE IF NOT EXISTS chat_message (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  from_id     BIGINT       NOT NULL COMMENT '发送人id，客服为999',
  to_id       BIGINT       NOT NULL COMMENT '接收人id',
  content     VARCHAR(1000) NOT NULL COMMENT '消息内容',
  kind        VARCHAR(10)  NOT NULL DEFAULT 'chat' COMMENT 'chat-用户私聊 service-客服会话',
  is_read     TINYINT      NOT NULL DEFAULT 0 COMMENT '0未读 1已读',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_pair (from_id, to_id),
  KEY idx_to_read (to_id, is_read),
  KEY idx_kind (kind)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='聊天消息表';
