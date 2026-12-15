package com.xingqi.websocket;

import jakarta.websocket.*;
import jakarta.websocket.server.PathParam;
import jakarta.websocket.server.ServerEndpoint;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 聊天实时通道：前端连接 ws://host:8081/ws/chat/{userId}
 * 每个用户一条长连接，服务端通过 push() 把新消息主动推给在线接收人。
 */
@ServerEndpoint("/ws/chat/{userId}")
@Component
public class ChatWebSocket {

    /** 在线连接表：userId -> session */
    private static final Map<Long, Session> ONLINE = new ConcurrentHashMap<>();

    @OnOpen
    public void onOpen(@PathParam("userId") Long userId, Session session) {
        ONLINE.put(userId, session);
        System.out.println("[星栖聊天] 用户上线：" + userId + "，当前在线 " + ONLINE.size() + " 人");
    }

    @OnClose
    public void onClose(@PathParam("userId") Long userId, Session session) {
        ONLINE.remove(userId, session);
        System.out.println("[星栖聊天] 用户下线：" + userId + "，当前在线 " + ONLINE.size() + " 人");
    }

    @OnError
    public void onError(@PathParam("userId") Long userId, Throwable t) {
        System.out.println("[星栖聊天] 连接异常 userId=" + userId + "：" + t.getMessage());
    }

    /** 推送消息给指定用户（在线才推，离线由前端拉历史消息补上） */
    public static boolean push(Long userId, String json) {
        Session session = ONLINE.get(userId);
        if (session == null || !session.isOpen()) return false;
        try {
            session.getBasicRemote().sendText(json);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static boolean isOnline(Long userId) {
        Session s = ONLINE.get(userId);
        return s != null && s.isOpen();
    }

    public static List<Long> onlineUsers() {
        return new ArrayList<>(ONLINE.keySet());
    }

    /** 心跳/测试：收到文本原样回显 */
    @OnMessage
    public void onMessage(String message, Session session) {
        try {
            if ("ping".equalsIgnoreCase(message)) session.getBasicRemote().sendText("pong");
        } catch (Exception ignored) {}
    }
}
