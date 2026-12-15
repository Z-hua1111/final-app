<template>
	<view class="page mine-page">
		<view class="hero" @click="openLogin">
			<view class="avatar"><image class="avatar-ic" src="/static/icons/paw.svg" mode="aspectFit"></image></view>
			<view class="grow">
				<view class="nm">{{ state.loggedIn ? ('星友 · ' + (state.user && state.user.nickname ? state.user.nickname : '小星')) : '点击登录' }}</view>
				<view class="role">{{ roleText }}</view>
			</view>
			<view class="tag" :class="authTagClass">{{ authText }}</view>
		</view>

		<view v-if="state.loggedIn && state.auth === 'pending'" class="cert-banner">
			<view class="cert-banner-t">认证审核中…</view>
			<view class="cert-banner-s">我们会在 1-2 个工作日完成审核</view>
			<button class="btn ghost sm" @click="mockCert">模拟审核通过</button>
		</view>

		<view v-if="state.loggedIn && state.auth === 'done'" class="cert-banner done">
			<view class="cert-banner-t">已认证 · {{ roleText }}</view>
			<view class="cert-banner-s">认证编号 XQ-{{ state.role.toUpperCase() }}-2026</view>
		</view>

		<view class="stats card">
			<view class="st"><b>{{ reportCount }}</b><span>我的上报</span></view>
			<view class="st"><b>{{ archiveCount }}</b><span>我的档案</span></view>
			<view class="st"><b>{{ state.fav.length }}</b><span>收藏</span></view>
			<view class="st"><b>{{ applyCount }}</b><span>申请</span></view>
		</view>

		<view class="card menu">
			<view class="menu-item" @click="go('/pages/messages/messages')">
				<view class="mi-ic i-chat"><image class="mi-img" src="/static/icons/bell.svg" mode="aspectFit"></image></view>
				<view class="grow">系统通知</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=report')">
				<view class="mi-ic i-report"><image class="mi-img" src="/static/icons/report.svg" mode="aspectFit"></image></view>
				<view class="grow">我的上报</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=fav')">
				<view class="mi-ic i-fav"><image class="mi-img" src="/static/icons/heart.svg" mode="aspectFit"></image></view>
				<view class="grow">我的收藏</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/visit/visit')">
				<view class="mi-ic i-visit"><image class="mi-img" src="/static/icons/calendar.svg" mode="aspectFit"></image></view>
				<view class="grow">回访打卡</view><text class="arrow">›</text>
			</view>
		</view>

		<view class="card menu">
			<view class="menu-item" @click="go('/pages/cert/cert')">
				<view class="mi-ic i-cert"><image class="mi-img" src="/static/icons/idcard.svg" mode="aspectFit"></image></view>
				<view class="grow">身份认证</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/org/org')">
				<view class="mi-ic i-org"><image class="mi-img" src="/static/icons/building.svg" mode="aspectFit"></image></view>
				<view class="grow">机构工作台</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/guide/guide')">
				<view class="mi-ic i-guide"><image class="mi-img" src="/static/icons/book.svg" mode="aspectFit"></image></view>
				<view class="grow">新手引导</view><text class="arrow">›</text>
			</view>
		</view>

		<view v-if="state.loggedIn" class="card menu">
			<view class="menu-item" @click="doLogout">
				<view class="mi-ic i-out"><image class="mi-img" src="/static/icons/logout.svg" mode="aspectFit"></image></view>
				<view class="grow">退出登录</view><text class="arrow">›</text>
			</view>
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
		},
		authText() {
			return { none: '未认证', pending: '审核中', done: '已认证' }[this.state.auth] || '未认证'
		},
		authTagClass() {
			return { none: 'gray', pending: 'y', done: 'g' }[this.state.auth] || 'gray'
		}
	},
	onShow() {
		this.loadApply()
		loadFavorites()
	},
	methods: {
		mockCert() {
			this.state.auth = 'done'
			uni.setStorageSync('xq_auth', 'done')
			uni.setStorageSync('xq_role', this.state.role)
			toast('认证通过，专属功能已解锁')
		},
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
.mine-page { padding-bottom: 0; }
.hero { display: flex; align-items: center; gap: 20rpx; background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 28rpx; padding-top: calc(28rpx + env(safe-area-inset-top)); border-radius: 0 0 32rpx 32rpx; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; background: linear-gradient(135deg,#FFEFCE,#FFD37F); display: flex; align-items: center; justify-content: center; box-shadow: inset 0 0 0 4rpx rgba(255,255,255,.6); }
.avatar-ic { width: 58rpx; height: 58rpx; }
.nm { font-size: 32rpx; font-weight: 700; }
.role { font-size: 22rpx; color: #8C8272; margin-top: 8rpx; }
.stats { display: flex; margin-top: 24rpx; }
.st { flex: 1; text-align: center; }
.st b { display: block; font-size: 36rpx; }
.st span { display: block; font-size: 22rpx; color: var(--muted); margin-top: 4rpx; }
.cert-banner { margin: 24rpx 28rpx 0; padding: 24rpx; background: #F5F2EC; border: 1rpx solid var(--line); border-radius: 18rpx; }
.cert-banner.done { background: linear-gradient(135deg,#EAF7F0,#FFF); border-color: #CBE9D8; }
.cert-banner-t { font-size: 26rpx; font-weight: 700; color: #8C8272; }
.cert-banner.done .cert-banner-t { color: #3FA269; }
.cert-banner-s { font-size: 22rpx; color: var(--muted); margin-top: 8rpx; }
.cert-banner .btn { margin-top: 16rpx; }
.menu { padding: 0; overflow: hidden; }
/* 菜单图标：圆角浅色底 + 线性扁平图标 */
.mi-ic { width: 66rpx; height: 66rpx; border-radius: 22rpx; flex: 0 0 auto; display: flex; align-items: center; justify-content: center; }
.mi-img { width: 34rpx; height: 34rpx; }
.i-chat { background: linear-gradient(135deg,#FFF6E4,#FFE6BE); }
.i-report { background: linear-gradient(135deg,#FFF2EA,#FFDCCE); }
.i-fav { background: linear-gradient(135deg,#FFF1F1,#FFDADA); }
.i-visit { background: linear-gradient(135deg,#F1F8F0,#DCEDDF); }
.i-cert { background: linear-gradient(135deg,#F1F5FB,#DCE6F1); }
.i-org { background: linear-gradient(135deg,#FAF4E8,#EFE2C9); }
.i-guide { background: linear-gradient(135deg,#F8F7E8,#EDEBC9); }
.i-out { background: linear-gradient(135deg,#F6F5F2,#E8E5DD); }
.menu .menu-item:last-child { border-bottom: none; }
</style>
