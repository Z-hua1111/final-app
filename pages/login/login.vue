<template>
	<view class="login">
		<view class="logo"><image :src="admin ? '/static/icons/shield.svg' : '/static/icons/map-paw.svg'" mode="aspectFit"></image></view>
		<h1>{{ admin ? '管理员登录' : '星栖' }}</h1>
		<view class="slo">{{ admin ? '平台管理专用入口' : (reg ? '创建新账号' : '让每一个小生命，都有归处') }}</view>

		<block v-if="admin">
			<view class="field"><view class="field-ic"><image src="/static/icons/idcard.svg" mode="aspectFit"></image></view><input v-model="account" placeholder="管理员账号" /></view>
			<view class="field"><view class="field-ic"><image src="/static/icons/lock.svg" mode="aspectFit"></image></view><input v-model="pwd" password placeholder="密码" /></view>
			<button class="btn y block" @click="doAdminLogin">登 录</button>
			<view class="login-foot"><text @click="admin = false">← 返回普通登录</text></view>
		</block>

		<block v-else>
			<view class="field"><view class="field-ic"><image src="/static/icons/phone.svg" mode="aspectFit"></image></view><input v-model="phone" placeholder="请输入手机号" /></view>
			<view v-if="reg" class="field"><view class="field-ic"><image src="/static/icons/key.svg" mode="aspectFit"></image></view><input v-model="pwd" password placeholder="设置密码" /></view>
			<block v-else>
				<view class="seg">
					<text :class="{ on: mode === 'code' }" @click="mode = 'code'">验证码登录</text>
					<text :class="{ on: mode === 'pwd' }" @click="mode = 'pwd'">密码登录</text>
				</view>
				<view v-if="mode === 'code'" class="code-row">
					<view class="field"><view class="field-ic"><image src="/static/icons/code.svg" mode="aspectFit"></image></view><input v-model="code" placeholder="验证码" /></view>
					<text class="code-btn" @click="sendCode">获取验证码</text>
				</view>
				<view v-else class="field"><view class="field-ic"><image src="/static/icons/lock.svg" mode="aspectFit"></image></view><input v-model="pwd" password placeholder="请输入密码" /></view>
			</block>
			<button class="btn y block" @click="doLogin">{{ reg ? '注 册' : '登 录' }}</button>
			<view class="login-foot">
				<text @click="reg = !reg">{{ reg ? '已有账号？返回登录' : '注册新账号' }}</text>
				<text @click="toast('找回密码功能待接入')">忘记密码</text>
			</view>
			<view class="guest-entry" @click="skipLogin">游客浏览，跳过登录 ›</view>
			<view class="admin-entry" @click="admin = true">管理员登录入口</view>
		</block>
	</view>
</template>

<script>
import { state, toast, setLogin, logout } from '@/store/index.js'
import { resumeChat, closeChat } from '@/utils/chat.js'
import { login, register } from '@/utils/api.js'
export default {
	data() {
		return { admin: false, reg: false, mode: 'pwd', phone: '13800000001', code: '', pwd: '123456', account: 'admin', loading: false }
	},
	methods: {
		skipLogin() {
			// 游客模式：清空任何残留登录态，直接进首页浏览公开内容
			logout()
			closeChat()
			toast('已以游客身份进入')
			setTimeout(() => uni.reLaunch({ url: '/pages/home/home' }), 300)
		},
		sendCode() { toast('演示环境未接入短信，请用密码登录') },
		async doLogin() {
			const phone = (this.phone || '').replace(/\s/g, '')
			if (!phone) { toast('请输入手机号'); return }
			if (!this.pwd) { toast('请输入密码'); return }
			if (this.loading) return
			this.loading = true
			try {
				if (this.reg) {
					await register(phone, this.pwd)
					toast('注册成功，正在登录…')
				}
				const data = await login(phone, this.pwd)
				setLogin(data.user, data.token)
				resumeChat(data.user.id)
				toast('欢迎回来，' + (data.user.nickname || phone))
				setTimeout(() => {
					// 从别的页面跳过来的，登录后原路返回；否则回首页
					const pages = getCurrentPages()
					if (pages.length > 1) uni.navigateBack()
					else uni.reLaunch({ url: '/pages/home/home' })
				}, 500)
			} catch (e) {
				toast(e.message || '登录失败')
			} finally {
				this.loading = false
			}
		},
		doAdminLogin() {
			if (this.account.trim() !== 'admin' || this.pwd.trim() !== '123456') {
				toast('管理员账号或密码错误')
				return
			}
			state.loggedIn = true
			state.role = 'admin'
			// 客服在后端固定为 id=999，以此身份收发用户咨询
			state.user = { id: 999, nickname: '星栖客服', role: 2 }
			resumeChat(999)
			uni.reLaunch({ url: '/pages/admin/admin' })
		},
		toast
	}
}
</script>

<style scoped>
.login { min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 160rpx 48rpx 60rpx; background: var(--bg); }
.logo { width: 120rpx; height: 120rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.logo image { width: 58rpx !important; height: 58rpx !important; display: block; }
h1 { font-size: 38rpx; font-weight: 700; color: var(--text); margin: 24rpx 0 8rpx; }
.slo { font-size: 24rpx; color: var(--muted); margin-bottom: 60rpx; text-align: center; }
.field { width: 100%; gap: 16rpx; }
.field-ic { width: 56rpx; height: 56rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; overflow: hidden; }
.field-ic image { width: 32rpx !important; height: 32rpx !important; display: block; }
.seg { display: flex; width: 100%; gap: 16rpx; margin-bottom: 20rpx; }
.seg text { flex: 1; text-align: center; padding: 14rpx; font-size: 26rpx; border-radius: 999rpx; background: #FFF; border: 1rpx solid var(--line); color: var(--muted); }
.seg text.on { background: var(--y2); border-color: var(--y2); color: #FFF; font-weight: 400; }
.code-row { display: flex; align-items: center; width: 100%; gap: 12rpx; }
.code-row .field { flex: 1; }
.code-btn { font-size: 24rpx; color: var(--y2); white-space: nowrap; }
.btn { width: 100%; margin-top: 20rpx; }
.login-foot { display: flex; justify-content: space-between; width: 100%; margin-top: 28rpx; font-size: 24rpx; color: var(--y2); }
.guest-entry { margin-top: 40rpx; width: 100%; text-align: center; font-size: 26rpx; color: #8A5F00; background: var(--y-soft); border: 1rpx solid var(--y-line); border-radius: 999rpx; padding: 20rpx 0; }
.admin-entry { margin-top: 40rpx; font-size: 22rpx; color: #B4A992; text-decoration: underline; }
</style>
