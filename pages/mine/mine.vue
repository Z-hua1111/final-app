<template>
	<view class="page mine-page">
		<view class="hero" @click="openLogin">
			<view class="hero-watermark"><image src="/static/icons/paw.svg" mode="aspectFit"></image></view>
			<view class="avatar"><image class="avatar-ic" src="/static/icons/map-paw.svg" mode="aspectFit"></image></view>
			<view class="grow">
				<view class="nm">{{ state.loggedIn ? ('星友 · ' + (state.user && state.user.nickname ? state.user.nickname : '小星')) : '点击登录' }}</view>
				<view class="role">{{ roleText }}</view>
			</view>
			<view class="tag" :class="authTagClass" @click.stop="openCert">{{ authText }}</view>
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

		<view class="sec-label"><h2>我的</h2></view>
		<view class="card menu">
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=report')">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/report.svg" mode="aspectFit"></image></view>
				<view class="grow">我的上报 <text class="cnt">{{ reportCount }}</text></view>
				<text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=fav')">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/heart.svg" mode="aspectFit"></image></view>
				<view class="grow">我的收藏 <text class="cnt">{{ state.fav.length }}</text></view>
				<text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/archives/archives')">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/book.svg" mode="aspectFit"></image></view>
				<view class="grow">我的档案</view>
				<text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=apply')">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/target.svg" mode="aspectFit"></image></view>
				<view class="grow">我的申请 <text class="cnt">{{ applyCount }}</text></view>
				<text class="arrow">›</text>
			</view>
		</view>

		<view class="sec-label"><h2>更多</h2></view>
		<view class="card menu">
			<view class="menu-item" @click="go('/pages/visit/visit')">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/calendar.svg" mode="aspectFit"></image></view>
				<view class="grow">回访打卡</view><text class="arrow">›</text>
			</view>
			<view v-if="isOrg" class="menu-item" @click="go('/pages/org/org')">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/building.svg" mode="aspectFit"></image></view>
				<view class="grow">机构工作台</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="openHelp">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/chat.svg" mode="aspectFit"></image></view>
				<view class="grow">帮助与反馈</view><text class="arrow">›</text>
			</view>
		</view>

		<view v-if="state.loggedIn" class="card menu">
			<view class="menu-item" @click="doLogout">
				<view class="mi-ic"><image class="mi-img" src="/static/icons/logout.svg" mode="aspectFit"></image></view>
				<view class="grow">退出登录</view><text class="arrow">›</text>
			</view>
		</view>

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
			if (!this.state.loggedIn) return '去登录 ›'
			if (this.state.auth === 'none') return '去认证 ›'
			return { none: '去认证 ›', pending: '审核中', done: '已认证' }[this.state.auth] || '去认证 ›'
		},
		authTagClass() {
			if (!this.state.loggedIn || this.state.auth === 'none') return 'link'
			return { none: 'link', pending: 'y', done: 'g' }[this.state.auth] || 'link'
		},
		isOrg() {
			return this.state.loggedIn && (this.state.role === 'org' || this.state.role === 'admin')
		}
	},
	onShow() {
		this.loadApply()
		loadFavorites()
	},
	methods: {
		openCert() {
			if (!this.state.loggedIn) { uni.navigateTo({ url: '/pages/login/login' }); return }
			if (this.state.auth === 'done') { toast('已完成认证'); return }
			uni.navigateTo({ url: '/pages/cert/cert' })
		},
		openHelp() {
			uni.showModal({
				title: '帮助与反馈',
				content: '1. 上报提交后，可在「我的上报」查看进度；\n2. 领养需先完成预审问卷，再确认领养公约；\n3. 身份认证一般 1-2 个工作日审核。\n如需人工协助，请在系统通知中留言。',
				showCancel: false,
				confirmText: '知道了'
			})
		},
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
.hero { position: relative; overflow: hidden; display: flex; align-items: center; gap: 20rpx; background: #FFF4DC; padding: 48rpx 28rpx 56rpx; border-radius: 0 0 36rpx 36rpx; }
.hero-watermark { position: absolute; right: 16rpx; top: 58%; width: 168rpx !important; height: 168rpx !important; opacity: 0.2; }
.hero-watermark image { width: 100% !important; height: 100% !important; display: block; }
.hero > *:not(.hero-watermark) { position: relative; z-index: 1; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: inset 0 0 0 4rpx rgba(255,255,255,.6); }
.avatar-ic { width: 58rpx !important; height: 58rpx !important; display: block; }
.nm { font-size: 38rpx; font-weight: 700; line-height: 1.2; }
.role { font-size: 22rpx; font-weight: 400; color: #8C8272; margin-top: 8rpx; }
.tag.link { background: rgba(255,255,255,.9); color: #B4782A; border: 1rpx solid #F0D6A6; font-weight: 600; }
.cert-banner { margin: 24rpx 28rpx 0; padding: 24rpx; background: #F5F2EC; border: 1rpx solid var(--line); border-radius: 18rpx; }
.cert-banner.done { background: linear-gradient(135deg,#EAF7F0,#FFF); border-color: #CBE9D8; }
.cert-banner-t { font-size: 26rpx; font-weight: 700; color: #8C8272; }
.cert-banner.done .cert-banner-t { color: #3FA269; }
.cert-banner-s { font-size: 22rpx; color: var(--muted); margin-top: 8rpx; }
.cert-banner .btn { margin-top: 16rpx; }
.sec-label { display: flex; align-items: center; gap: 10rpx; margin: 28rpx 34rpx 8rpx; }
.sec-label h2 { font-size: 30rpx; font-weight: 700; color: var(--text); margin: 0; }
.menu { padding: 0; overflow: hidden; }
/* 菜单图标：统一圆形浅黄底 + 琥珀线性图标 */
.mi-ic { width: 72rpx; height: 72rpx; border-radius: 50%; background: var(--y-soft); flex: 0 0 auto; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.mi-img { width: 44rpx !important; height: 44rpx !important; display: block; }
.menu-item .grow { font-size: 26rpx; color: var(--text); }
.cnt { font-size: 24rpx; color: #B6B1A5; margin-left: 6rpx; }
.menu .menu-item:last-child { border-bottom: none; }
</style>
