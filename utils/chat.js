/**
 * 聊天模块：WebSocket 实时连接 + 聊天接口
 * 连接地址由 config.js 的 BASE_URL 自动推导（http -> ws），两台电脑联调时只改 BASE_URL 一处即可。
 */
import { BASE_URL, TIMEOUT } from './config.js'
import { get, post } from './request.js'

export const SERVICE_ID = 999

let socketTask = null
let boundUserId = null
let reconnectTimer = null
let manualClose = false
let retryCount = 0              // 连续失败次数，避免无限重连刷屏
const MAX_RETRY = 2             // 最多自动重试 2 次后静默停止（聊天仍走 HTTP，不影响收发）
let warnedOnce = false          // 失败只提示一次，不重复刷日志
const listeners = []

function wsUrl(userId) {
	return BASE_URL.replace(/^http/, 'ws') + '/ws/chat/' + userId
}

/** 建立当前用户的长连接；重复调用不会建多条 */
export function connectChat(userId) {
	if (!userId) return
	if (socketTask && boundUserId === userId) return
	// 已经静默停止重试时，不再反复发起连接（进入聊天页会由页面重新触发）
	closeChat(true)
	boundUserId = userId
	manualClose = false
	try {
		socketTask = uni.connectSocket({ url: wsUrl(userId), success() {}, fail(e) {
			// 连接失败交给 onClose 统一处理，避免刷屏
		} })
		socketTask.onOpen(() => {
			retryCount = 0
			warnedOnce = false
			if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
		})
		socketTask.onMessage((res) => {
			let evt = null
			try { evt = JSON.parse(res.data) } catch (e) { return }
			if (evt && evt.type === 'message' && evt.message) {
				listeners.forEach(fn => { try { fn(evt.message) } catch (e) {} })
			}
		})
		socketTask.onClose(() => {
			socketTask = null
			if (manualClose || !boundUserId) return
			retryCount++
			// 只在第一次失败时提示一次，之后静默；达到上限后不再重连
			if (!warnedOnce) {
				console.info('[星栖聊天] 实时通道暂不可用，消息收发仍可正常使用')
				warnedOnce = true
			}
			if (retryCount <= MAX_RETRY) {
				reconnectTimer = setTimeout(() => connectChat(boundUserId), 3000)
			}
		})
		socketTask.onError(() => {})
	} catch (e) {
		// 静默处理，不影响主流程
	}
}

/** 聊天页进入时调用：允许再尝试建立实时连接（HTTP 消息收发不受影响） */
export function resumeChat(userId) {
	if (!userId) return
	retryCount = 0
	warnedOnce = false
	connectChat(userId)
}

/** 主动断开（退出登录时调用） */
export function closeChat(silent = false) {
	manualClose = true
	if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null }
	if (socketTask) {
		try { socketTask.close({ code: 1000 }) } catch (e) {}
		socketTask = null
	}
	boundUserId = null
}

/** 注册消息监听，返回取消监听函数 */
export function onChatMessage(fn) {
	listeners.push(fn)
	return () => {
		const i = listeners.indexOf(fn)
		if (i >= 0) listeners.splice(i, 1)
	}
}

/* ---------- 接口 ---------- */
export function chatUsers(userId) {
	return get('/api/chat/users', { userId })
}

export function conversations(userId) {
	return get('/api/chat/conversations', { userId })
}

export function chatMessages(userId, peerId) {
	return get('/api/chat/messages', { userId, peerId })
}

export function sendChat(fromId, toId, content, kind = 'chat') {
	return post('/api/chat/send', { fromId, toId, content, kind })
}

export function markChatRead(userId, peerId) {
	return post('/api/chat/read', { userId, peerId })
}

export function onlineUsers() {
	return get('/api/chat/online')
}

/** 把后端时间 "2026-12-11T15:45:11" 转成 HH:mm */
export function shortTime(t) {
	if (!t) return ''
	const s = String(t)
	return s.length >= 16 ? s.slice(11, 16) : s
}
