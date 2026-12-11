<template>
	<view class="page mine-page">
		<view class="status-hold"></view>
		<view class="hero" @click="openLogin">
			<view class="avatar">🐾</view>
			<view class="grow">
				<view class="nm">{{ state.loggedIn ? ('星友 · ' + (state.user && state.user.nickname ? state.user.nickname : '小星')) : '点击登录' }}</view>
				<view class="role">{{ roleText }}</view>
			</view>
			<view class="tag y">{{ state.auth === 'none' ? '未认证' : '已认证' }}</view>
		</view>

		<view class="stats card">
			<view class="st"><b>{{ reportCount }}</b><span>我的上报</span></view>
			<view class="st"><b>{{ archiveCount }}</b><span>我的档案</span></view>
			<view class="st"><b>{{ state.fav.length }}</b><span>收藏</span></view>
			<view class="st"><b>{{ applyCount }}</b><span>申请</span></view>
		</view>

		<view class="card menu">
			<view class="menu-item" @click="go('/pages/messages/messages')"><text class="mi">💬</text><view class="grow">消息中心</view><text class="arrow">›</text></view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=report')"><text class="mi">📮</text><view class="grow">我的上报</view><text class="arrow">›</text></view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=fav')"><text class="mi">💖</text><view class="grow">我的收藏</view><text class="arrow">›</text></view>
			<view class="menu-item" @click="go('/pages/visit/visit')"><text class="mi">📅</text><view class="grow">回访打卡</view><text class="arrow">›</text></view>
		</view>

		<view class="card menu">
			<view class="menu-item" @click="go('/pages/cert/cert')"><text class="mi">🪪</text><view class="grow">身份认证</view><text class="arrow">›</text></view>
			<view class="menu-item" @click="go('/pages/org/org')"><text class="mi">🏢</text><view class="grow">机构工作台</view><text class="arrow">›</text></view>
			<view class="menu-item" @click="go('/pages/guide/guide')"><text class="mi">📖</text><view class="grow">新手引导</view><text class="arrow">›</text></view>
		</view>

		<view v-if="state.loggedIn" class="card menu">
			<view class="menu-item" @click="doLogout"><text class="mi">🚪</text><view class="grow">退出登录</view><text class="arrow">›</text></view>
		</view>

		<view class="skeleton-note">骨架页面：登录状态、角色、认证都接的是全局 state，登录后可联动显示。</view>
		<view style="height:140rpx"></view>
	</view>
</template>

<script>
import { state, logout, toast, loadFavorites } from '@/store/index.js'
import { fetchMyApplications, fetchMyReports } from '@/utils/api.js'
export default {
	data() { return { state, applyCount: 0, reportCount: 0, archiveCount: 0 } },
	computed: {
		roleText() {
			if (!this.state.loggedIn) return '游客'
			return { guest: '普通用户', volunteer: '志愿者', org: '认证机构', admin: '管理员' }[this.state.role] || '普通用户'
		}
	},
	onShow() {
		this.loadApply()
		loadFavorites()
	},
	methods: {
		go(url) {
			if (!this.state.loggedIn) { uni.navigateTo({ url: '/pages/login/login' }); return }
			uni.navigateTo({ url })
		},
		openLogin() {
			if (!this.state.loggedIn) uni.navigateTo({ url: '/pages/login/login' })
		},
		async loadApply() {
			if (!this.state.loggedIn || !this.state.user) {
				this.applyCount = 0
				this.reportCount = 0
				return
			}
			try {
				const list = await fetchMyApplications(this.state.user.id)
				this.applyCount = (list || []).length
			} catch (e) {
				console.warn('[我的] 申请数读取失败：', e.message)
				this.applyCount = 0
			}
			try {
				const reports = await fetchMyReports(this.state.user.id)
				this.reportCount = (reports || []).length
			} catch (e) {
				console.warn('[我的] 上报数读取失败：', e.message)
				this.reportCount = 0
			}
		},
		doLogout() {
			uni.showModal({
				title: '退出登录',
				content: '确定要退出当前账号吗？',
				success: (r) => {
				if (r.confirm) {
					logout()
					this.applyCount = 0
					this.reportCount = 0
					toast('已退出登录')
					setTimeout(() => {
						uni.reLaunch({ url: '/pages/login/login' })
					}, 400)
				}
				}
			})
		}
	}
}
</script>

<style scoped>
.status-hold { height: 60rpx; background: #EEE6D6; }
.mine-page { padding-bottom: 0; }
.hero { display: flex; align-items: center; gap: 20rpx; background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 28rpx; border-radius: 0 0 32rpx 32rpx; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; background: #FFF; display: flex; align-items: center; justify-content: center; font-size: 60rpx; }
.nm { font-size: 32rpx; font-weight: 700; }
.role { font-size: 22rpx; color: #8C8272; margin-top: 8rpx; }
.stats { display: flex; margin-top: 24rpx; }
.st { flex: 1; text-align: center; }
.st b { display: block; font-size: 36rpx; }
.st span { display: block; font-size: 22rpx; color: var(--muted); margin-top: 4rpx; }
.menu { padding: 0; overflow: hidden; }
</style>
