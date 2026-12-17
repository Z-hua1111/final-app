<template>
	<view class="page">
		<view class="pad"><text class="muted">选择一位用户发起私聊</text></view>
		<view v-if="list.length === 0" class="empty">暂时没有可联系的用户</view>
		<view v-for="u in list" :key="u.id" class="menu-item" @click="openChat(u)">
			<view class="avatar" :class="u.role === 2 ? 'svc' : ''">
				<image :src="u.role === 2 ? '/static/icons/headset.svg' : '/static/icons/user.svg'" mode="aspectFit"></image>
			</view>
			<view class="grow"><b>{{ displayName(u.nickname) }}</b><view class="muted">{{ u.role === 2 ? '平台客服' : (u.role === 1 ? '救助机构' : '普通用户') }}</view></view>
			<text class="arrow">›</text>
		</view>
	</view>
</template>

<script>
import { state, toast } from '@/store/index.js'
import { chatUsers, SERVICE_ID } from '@/utils/chat.js'

export default {
	data() {
		return { list: [] }
	},
	onShow() {
		if (!state.user) { toast('请先登录'); return }
		chatUsers(state.user.id).then(rows => { this.list = rows || [] }).catch(() => { this.list = [] })
	},
	methods: {
		displayName(name) {
			return (name || '').replace(/^用户\s*(\d+)$/, '用户 $1')
		},
		openChat(u) {
			const name = this.displayName(u.nickname || '聊天')
			uni.navigateTo({ url: '/pages/chat/chat?peerId=' + (u.id || SERVICE_ID) + '&peerName=' + encodeURIComponent(name) + '&kind=' + (u.role === 2 ? 'service' : 'chat') })
		}
	}
}
</script>

<style scoped>
.avatar { width: 76rpx; height: 76rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; overflow: hidden; }
.avatar image { width: 40rpx !important; height: 40rpx !important; display: block; }
.menu-item b { font-size: 27rpx; }
.empty { text-align: center; color: var(--muted); font-size: 24rpx; padding: 120rpx 0; }
</style>
