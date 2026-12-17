<template>
	<view class="page">
		<view class="entry">
			<view class="entry-item" @click="goChat">
				<view class="entry-ic"><image src="/static/icons/chat.svg" mode="aspectFit"></image></view>
				<view class="grow"><b>在线会话</b><view class="muted">查看客服咨询与私聊消息</view></view>
				<text class="arrow">›</text>
			</view>
		</view>
		<view class="sec-h">
			<view class="sec-title"><view class="sec-paw"><image src="/static/icons/map-paw.svg" mode="aspectFit"></image></view><h2>{{ messages.length }} 条通知</h2></view>
			<text class="more" @click="readAll">全部已读</text>
		</view>
		<view v-for="m in messages" :key="m.id" class="menu-item msg" @click="read(m)">
			<view class="msg-ic"><image :src="m.icon" mode="aspectFit"></image></view>
			<view class="grow"><view class="row"><b>{{ m.title }}</b><text v-if="!m.read" class="dot"></text></view><view class="muted">{{ m.desc }}</view><view class="muted">{{ m.time }} · {{ m.type }}</view></view>
		</view>
	</view>
</template>
<script>
import { messages, commitMessageRead, state, syncChatUnread } from '@/store/index.js'
export default {
	data() {
		return { messages, state }
	},
	onShow() {
		syncChatUnread()
	},
	methods: {
		goChat() { uni.navigateTo({ url: '/pages/chatList/chatList' }) },
		// 在响应式对象上打已读，当前页小圆点立即消失；再持久化 + 同步首页红点
		read(m) { m.read = true; commitMessageRead() },
		readAll() { this.messages.forEach((m) => { m.read = true }); commitMessageRead() }
	}
}
</script>
<style scoped>
.entry { margin: 20rpx 28rpx 8rpx; background: #fff; border-radius: 20rpx; box-shadow: var(--shadow); overflow: hidden; }
.entry-item { display: flex; align-items: center; gap: 18rpx; padding: 24rpx; border-bottom: 1rpx solid var(--line); }
.entry-item:last-child { border-bottom: none; }
.entry-ic { width: 72rpx; height: 72rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; }
.entry-ic image { width: 44rpx !important; height: 44rpx !important; display: block; }
.entry-item b { font-size: 28rpx; }
.entry-item .muted { font-size: 22rpx; margin-top: 6rpx; }
.arrow { color: var(--muted); font-size: 32rpx; }
.more { color: var(--y2); font-size: 24rpx; }
.sec-title { display: flex; align-items: center; gap: 10rpx; min-width: 0; }
.sec-paw { width: 28rpx !important; height: 28rpx !important; opacity: 0.65; flex: 0 0 auto; }
.sec-paw image { width: 100% !important; height: 100% !important; display: block; }
.sec-title h2 { font-size: 30rpx; font-weight: 700; color: var(--text); margin: 0; }
.msg-ic { width: 72rpx; height: 72rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; overflow: hidden; }
.msg-ic image { width: 44rpx !important; height: 44rpx !important; display: block; }
.msg .muted { font-size: 22rpx; margin-top: 6rpx; }
.dot { width: 14rpx; height: 14rpx; border-radius: 50%; background: var(--red); }
</style>
