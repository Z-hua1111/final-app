<template>
	<view class="page mine-page">
		<view class="hero" @click="openLogin">
			<view class="avatar"><image class="avatar-ic" src="/static/icons/paw.svg" mode="aspectFit"></image></view>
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

		<view class="sec-label">我的</view>
		<view class="card menu">
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=report')">
				<view class="mi-ic i-report"><image class="mi-img" src="/static/icons/report.svg" mode="aspectFit"></image></view>
				<view class="grow">我的上报</view>
				<text class="cnt">{{ reportCount }}</text><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/listPage/listPage?type=fav')">
				<view class="mi-ic i-fav"><image class="mi-img" src="/static/icons/heart.svg" mode="aspectFit"></image></view>
				<view class="grow">我的收藏</view>
				<text class="cnt">{{ state.fav.length }}</text><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/archives/archives')">
				<view class="mi-ic i-arch"><image class="mi-img" src="/static/icons/book.svg" mode="aspectFit"></image></view>
				<view class="grow">我的档案</view>
				<text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="go('/pages/applyResult/applyResult')">
				<view class="mi-ic i-apply"><image class="mi-img" src="/static/icons/target.svg" mode="aspectFit"></image></view>
				<view class="grow">我的申请</view>
				<text class="cnt">{{ applyCount }}</text><text class="arrow">›</text>
			</view>
		</view>

		<view class="sec-label">更多</view>
		<view class="card menu">
			<view class="menu-item" @click="go('/pages/visit/visit')">
				<view class="mi-ic i-visit"><image class="mi-img" src="/static/icons/calendar.svg" mode="aspectFit"></image></view>
				<view class="grow">回访打卡</view><text class="arrow">›</text>
			</view>
			<view v-if="isOrg" class="menu-item" @click="go('/pages/org/org')">
				<view class="mi-ic i-org"><image class="mi-img" src="/static/icons/building.svg" mode="aspectFit"></image></view>
				<view class="grow">机构工作台</view><text class="arrow">›</text>
			</view>
			<view class="menu-item" @click="openHelp">
				<view class="mi-ic i-help"><image class="mi-img" src="/static/icons/chat.svg" mode="aspectFit"></image></view>
				<view class="grow">帮助与反馈</view><text class="arrow">›</text>
			</view>
		</view>

		<view v-if="state.loggedIn" class="card menu">
			<view class="menu-item" @click="doLogout">
				<view class="mi-ic i-out"><image class="mi-img" src="/static/icons/logout.svg" mode="aspectFit"></image></view>
				<view class="grow">退出登录</view><text class="arrow">›</text>
			</view>
		</view>

		<view class="ver" @click="checkVersion">版本 V{{ version }}</view>
		<view style="height:140rpx"></view>
	</view>
</template>

<script>
import { state, logout, toast, loadFavorites } from '@/store/index.js'
import { fetchMyApplications, fetchMyReports } from '@/utils/api.js'
export default {
	data() { return { state, applyCount: 0, reportCount: 0, archiveCount: 0, version: '1.0.0' } },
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
		this.readVersion()
	},
	methods: {
		readVersion() {
			try {
				const info = uni.getSystemInfoSync()
				if (info && info.appVersion) this.version = info.appVersion
			} catch (e) {}
		},
		checkVersion() {
			toast('已是最新版本 V' + this.version)
		},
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
.hero { display: flex; align-items: center; gap: 20rpx; background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 28rpx; padding-top: calc(28rpx + env(safe-area-inset-top)); border-radius: 0 0 32rpx 32rpx; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; background: linear-gradient(135deg,#FFEFCE,#FFD37F); display: flex; align-items: center; justify-content: center; box-shadow: inset 0 0 0 4rpx rgba(255,255,255,.6); }
.avatar-ic { width: 58rpx; height: 58rpx; }
.nm { font-size: 32rpx; font-weight: 700; }
.role { font-size: 22rpx; color: #8C8272; margin-top: 8rpx; }
.tag.link { background: rgba(255,255,255,.9); color: #B4782A; border: 1rpx solid #F0D6A6; font-weight: 600; }
.cert-banner { margin: 24rpx 28rpx 0; padding: 24rpx; background: #F5F2EC; border: 1rpx solid var(--line); border-radius: 18rpx; }
.cert-banner.done { background: linear-gradient(135deg,#EAF7F0,#FFF); border-color: #CBE9D8; }
.cert-banner-t { font-size: 26rpx; font-weight: 700; color: #8C8272; }
.cert-banner.done .cert-banner-t { color: #3FA269; }
.cert-banner-s { font-size: 22rpx; color: var(--muted); margin-top: 8rpx; }
.cert-banner .btn { margin-top: 16rpx; }
.sec-label { margin: 28rpx 34rpx 8rpx; font-size: 22rpx; color: #B3AEA3; letter-spacing: 2rpx; }
.menu { padding: 0; overflow: hidden; }
/* 菜单图标：圆角浅色底 + 线性扁平图标 */
.mi-ic { width: 66rpx; height: 66rpx; border-radius: 22rpx; flex: 0 0 auto; display: flex; align-items: center; justify-content: center; }
.mi-img { width: 34rpx; height: 34rpx; }
.i-report { background: linear-gradient(135deg,#FFF2EA,#FFDCCE); }
.i-fav { background: linear-gradient(135deg,#FFF1F1,#FFDADA); }
.i-arch { background: linear-gradient(135deg,#EEF4FF,#DCE7FB); }
.i-apply { background: linear-gradient(135deg,#FBF4E6,#F0E3C8); }
.i-visit { background: linear-gradient(135deg,#F1F8F0,#DCEDDF); }
.i-org { background: linear-gradient(135deg,#FAF4E8,#EFE2C9); }
.i-help { background: linear-gradient(135deg,#F4F3F8,#E7E5ED); }
.i-out { background: linear-gradient(135deg,#F6F5F2,#E8E5DD); }
.cnt { font-size: 24rpx; color: #B6B1A5; margin-right: 6rpx; }
.ver { margin: 36rpx 0 0; text-align: center; font-size: 22rpx; color: #BFB9AC; letter-spacing: 1rpx; }
.menu .menu-item:last-child { border-bottom: none; }
</style>