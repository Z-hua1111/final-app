<template>
	<view class="page chatlist">
		<view v-if="!state.loggedIn" class="empty">
			<view class="empty-ic"><image src="/static/icons/chat.svg" mode="aspectFit"></image></view>
			<text>登录后即可查看消息</text>
			<button class="btn y" @click="goLogin">去登录</button>
		</view>

		<block v-else>
			<view class="entry">
				<view class="entry-item" @click="openService">
					<view class="entry-ic"><image src="/static/icons/headset.svg" mode="aspectFit"></image></view>
					<view class="grow"><b>星栖客服</b><view class="muted">咨询领养、救助相关问题</view></view>
					<text class="arrow">›</text>
				</view>
				<view class="entry-item" @click="goContact">
					<view class="entry-ic"><image src="/static/icons/edit.svg" mode="aspectFit"></image></view>
					<view class="grow"><b>发起私聊</b><view class="muted">选择平台用户开始对话</view></view>
					<text class="arrow">›</text>
				</view>
			</view>

			<view class="sec-h">
				<view class="sec-title"><view class="sec-paw"><image src="/static/icons/map-paw.svg" mode="aspectFit"></image></view><h2>最近会话</h2></view>
				<text class="more" @click="load">刷新</text>
			</view>
			<view v-if="list.length === 0" class="empty small">还没有会话，点上面开始聊天吧</view>
			<view v-for="c in list" :key="c.peerId" class="menu-item conv" @click="openChat(c)">
				<view class="avatar" :class="c.peerRole === 'service' ? 'svc' : ''">
					<image :src="c.peerRole === 'service' ? '/static/icons/headset.svg' : '/static/icons/user.svg'" mode="aspectFit"></image>
				</view>
				<view class="grow">
					<view class="row"><b>{{ displayName(c.peerName) }}</b><text v-if="c.online" class="tag g tiny">在线</text></view>
					<view class="muted ellipsis">{{ c.lastContent }}</view>
				</view>
				<view class="right">
					<view class="muted tiny">{{ shortTime(c.lastTime) }}</view>
					<view v-if="c.unread > 0" class="badge">{{ c.unread > 99 ? '99+' : c.unread }}</view>
				</view>
			</view>
		</block>
	</view>
</template>

<script>
import { state, syncChatUnread, markChatViewed } from '@/store/index.js'
import { resumeChat, onChatMessage, conversations, shortTime, SERVICE_ID } from '@/utils/chat.js'

export default {
	data() {
		return { state, list: [], off: null }
	},
	onShow() {
		if (!state.loggedIn || !state.user) return
		// 进入消息列表即视为"已查看"，首页聊天气泡红点熄灭并持久化
		markChatViewed()
		resumeChat(state.user.id)
		this.load()
		this.off = onChatMessage(() => this.load())
	},
	onHide() {
		if (this.off) { this.off(); this.off = null }
	},
	onUnload() {
		if (this.off) { this.off(); this.off = null }
	},
	methods: {
		shortTime,
		displayName(name) {
			return (name || '').replace(/^用户\s*(\d+)$/, '用户 $1')
		},
		async load() {
			if (!state.user) return
			try {
				this.list = await conversations(state.user.id) || []
			} catch (e) {
				this.list = []
			}
			// 同步首页聊天气泡红点：会话总未读数为 0 时自动熄灭
			syncChatUnread()
		},
		openService() {
			uni.navigateTo({ url: '/pages/chat/chat?peerId=' + SERVICE_ID + '&peerName=' + encodeURIComponent('星栖客服') + '&kind=service' })
		},
		goContact() {
			uni.navigateTo({ url: '/pages/contact/contact' })
		},
		openChat(c) {
			const name = this.displayName(c.peerName)
			uni.navigateTo({ url: '/pages/chat/chat?peerId=' + c.peerId + '&peerName=' + encodeURIComponent(name) + '&kind=' + (c.kind || 'chat') })
		},
		goLogin() {
			uni.reLaunch({ url: '/pages/login/login' })
		}
	}
}
</script>

<style scoped>
.chatlist { background: #FAF8F3; min-height: 100vh; }
.entry { margin: 20rpx 28rpx 8rpx; background: #fff; border-radius: 20rpx; box-shadow: var(--shadow); overflow: hidden; }
.entry-item { display: flex; align-items: center; gap: 18rpx; padding: 24rpx; border-bottom: 1rpx solid var(--line); }
.entry-item:last-child { border-bottom: none; }
.entry-ic { width: 72rpx; height: 72rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; overflow: hidden; }
.entry-ic image { width: 44rpx !important; height: 44rpx !important; display: block; }
.entry-item b { font-size: 28rpx; }
.entry-item .muted { font-size: 22rpx; margin-top: 6rpx; }
.arrow { color: var(--muted); font-size: 32rpx; }
.sec-title { display: flex; align-items: center; gap: 10rpx; min-width: 0; }
.sec-paw { width: 28rpx !important; height: 28rpx !important; opacity: 0.65; flex: 0 0 auto; }
.sec-paw image { width: 100% !important; height: 100% !important; display: block; }
.sec-title h2 { font-size: 30rpx; font-weight: 700; color: var(--text); margin: 0; }
.conv { border-bottom: 1rpx solid var(--line); }
.avatar { width: 84rpx; height: 84rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; overflow: hidden; }
.avatar image { width: 44rpx !important; height: 44rpx !important; display: block; }
.conv .row { gap: 10rpx; }
.conv .row b { font-size: 28rpx; }
.conv .muted { font-size: 23rpx; margin-top: 6rpx; }
.tiny { font-size: 19rpx !important; padding: 2rpx 10rpx; }
.ellipsis { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; max-width: 420rpx; }
.right { display: flex; flex-direction: column; align-items: flex-end; gap: 10rpx; flex: 0 0 auto; }
.badge { min-width: 32rpx; height: 32rpx; padding: 0 8rpx; border-radius: 999rpx; background: var(--red); color: #fff; font-size: 19rpx; display: flex; align-items: center; justify-content: center; }
.empty { display: flex; flex-direction: column; align-items: center; gap: 20rpx; padding: 140rpx 40rpx; color: var(--muted); font-size: 26rpx; }
.empty-ic { width: 96rpx; height: 96rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; }
.empty-ic image { width: 52rpx !important; height: 52rpx !important; display: block; }
.empty.small { padding: 70rpx 40rpx; font-size: 24rpx; }
</style>
