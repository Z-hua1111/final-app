package com.xingqi.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.xingqi.common.Result;
import com.xingqi.entity.ChatMessage;
import com.xingqi.entity.User;
import com.xingqi.mapper.ChatMessageMapper;
import com.xingqi.mapper.UserMapper;
import com.xingqi.websocket.ChatWebSocket;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 聊天接口：用户私聊 + 客服会话
 * 客服固定 id = 999，昵称「星栖客服」
 */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    public static final Long SERVICE_ID = 999L;

    @Resource
    private ChatMessageMapper messageMapper;
    @Resource
    private UserMapper userMapper;
    @Resource
    private ObjectMapper objectMapper;

    /** 发送消息：落库 + 实时推送给接收人 */
    @PostMapping("/send")
    public Result<ChatMessage> send(@RequestBody Map<String, Object> body) {
        Long fromId = parseLong(body.get("fromId"));
        Long toId = parseLong(body.get("toId"));
        String content = body.get("content") == null ? "" : body.get("content").toString().trim();
        String kind = body.get("kind") == null ? "chat" : body.get("kind").toString();
        if (fromId == null || toId == null || content.isEmpty()) {
            return Result.fail(400, "发送人、接收人和内容不能为空");
        }
        if (content.length() > 1000) return Result.fail(400, "消息不能超过1000字");

        ChatMessage msg = new ChatMessage();
        msg.setFromId(fromId);
        msg.setToId(toId);
        msg.setContent(content);
        msg.setKind(kind);
        msg.setIsRead(0);
        msg.setCreateTime(LocalDateTime.now());
        messageMapper.insert(msg);

        // 实时推送事件：接收人在线就能立刻收到
        Map<String, Object> event = new LinkedHashMap<>();
        event.put("type", "message");
        event.put("message", msg);
        try {
            ChatWebSocket.push(toId, objectMapper.writeValueAsString(event));
        } catch (Exception ignored) {}

        return Result.ok(msg);
    }

    /** 会话列表：每个联系人/客服一条，含最后一条消息和未读数 */
    @GetMapping("/conversations")
    public Result<List<Map<String, Object>>> conversations(@RequestParam Long userId) {
        LambdaQueryWrapper<ChatMessage> sentQ = new LambdaQueryWrapper<>();
        sentQ.eq(ChatMessage::getFromId, userId);
        LambdaQueryWrapper<ChatMessage> recvQ = new LambdaQueryWrapper<>();
        recvQ.eq(ChatMessage::getToId, userId);

        List<ChatMessage> all = new ArrayList<>();
        all.addAll(messageMapper.selectList(sentQ));
        all.addAll(messageMapper.selectList(recvQ));
        all.sort((a, b) -> {
            if (a.getId() == null || b.getId() == null) return 0;
            return b.getId().compareTo(a.getId());
        });

        Map<Long, Map<String, Object>> map = new LinkedHashMap<>();
        for (ChatMessage m : all) {
            Long peer = Objects.equals(m.getFromId(), userId) ? m.getToId() : m.getFromId();
            if (peer == null) continue;
            Map<String, Object> c = map.computeIfAbsent(peer, k -> {
                Map<String, Object> x = new LinkedHashMap<>();
                x.put("peerId", k);
                x.put("unread", 0);
                return x;
            });
            if (!c.containsKey("lastContent")) {
                c.put("lastContent", m.getContent());
                c.put("lastTime", m.getCreateTime());
                c.put("kind", m.getKind());
            }
            if (Objects.equals(m.getToId(), userId) && (m.getIsRead() == null || m.getIsRead() == 0)) {
                c.put("unread", (Integer) c.get("unread") + 1);
            }
        }

        List<Map<String, Object>> list = new ArrayList<>(map.values());
        for (Map<String, Object> c : list) {
            Long peer = (Long) c.get("peerId");
            if (Objects.equals(peer, SERVICE_ID)) {
                c.put("peerName", "星栖客服");
                c.put("peerRole", "service");
            } else {
                User u = userMapper.selectById(peer);
                c.put("peerName", u == null ? ("用户 " + peer) : (u.getNickname() == null ? ("用户 " + peer) : u.getNickname()));
                c.put("peerRole", u != null && u.getRole() != null && u.getRole() == 1 ? "org" : "user");
            }
            c.put("online", ChatWebSocket.isOnline(peer));
        }
        list.sort((a, b) -> {
            LocalDateTime ta = (LocalDateTime) a.get("lastTime");
            LocalDateTime tb = (LocalDateTime) b.get("lastTime");
            if (ta == null || tb == null) return 0;
            return tb.compareTo(ta);
        });
        return Result.ok(list);
    }

    /** 两个用户之间的聊天记录（按时间正序） */
    @GetMapping("/messages")
    public Result<List<ChatMessage>> messages(@RequestParam Long userId,
                                              @RequestParam Long peerId,
                                              @RequestParam(defaultValue = "200") Integer limit) {
        LambdaQueryWrapper<ChatMessage> q = new LambdaQueryWrapper<>();
        q.and(w -> w.eq(ChatMessage::getFromId, userId).eq(ChatMessage::getToId, peerId))
         .or(w -> w.eq(ChatMessage::getFromId, peerId).eq(ChatMessage::getToId, userId))
         .orderByDesc(ChatMessage::getId)
         .last("LIMIT " + Math.min(Math.max(limit, 1), 500));
        List<ChatMessage> list = messageMapper.selectList(q);
        Collections.reverse(list);
        return Result.ok(list);
    }

    /** 把自己收到的、来自某人的消息标记为已读 */
    @PostMapping("/read")
    public Result<?> read(@RequestBody Map<String, Object> body) {
        Long userId = parseLong(body.get("userId"));
        Long peerId = parseLong(body.get("peerId"));
        if (userId == null || peerId == null) return Result.fail(400, "参数不完整");
        LambdaUpdateWrapper<ChatMessage> w = new LambdaUpdateWrapper<>();
        w.eq(ChatMessage::getFromId, peerId)
         .eq(ChatMessage::getToId, userId)
         .eq(ChatMessage::getIsRead, 0);
        ChatMessage update = new ChatMessage();
        update.setIsRead(1);
        messageMapper.update(update, w);
        return Result.ok();
    }

    /** 在线用户 id 列表 */
    @GetMapping("/online")
    public Result<List<Long>> online() {
        return Result.ok(ChatWebSocket.onlineUsers());
    }

    /** 可发起私聊的用户列表（排除自己与客服） */
    @GetMapping("/users")
    public Result<List<Map<String, Object>>> users(@RequestParam Long userId) {
        List<Map<String, Object>> list = new ArrayList<>();
        Map<String, Object> svc = new LinkedHashMap<>();
        svc.put("id", SERVICE_ID);
        svc.put("nickname", "星栖客服");
        svc.put("role", 2);
        list.add(svc);
        LambdaQueryWrapper<User> q = new LambdaQueryWrapper<>();
        q.ne(User::getId, userId);
        for (User u : userMapper.selectList(q)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("nickname", u.getNickname() == null ? ("用户 " + u.getId()) : u.getNickname());
            m.put("role", u.getRole());
            list.add(m);
        }
        return Result.ok(list);
    }

    private Long parseLong(Object o) {
        if (o == null) return null;
        try { return Long.valueOf(o.toString()); } catch (Exception e) { return null; }
    }
}
