<template>
	<view class="login">
		<view class="logo">{{ admin ? '⚙️' : '🐾' }}</view>
		<h1>{{ admin ? '管理员登录' : '星栖' }}</h1>
		<view class="slo">{{ admin ? '平台管理专用入口' : (reg ? '创建新账号' : '给流浪毛孩子一处可以栖息的家') }}</view>

		<block v-if="admin">
			<view class="field"><text>🆔</text><input v-model="account" placeholder="管理员账号" /></view>
			<view class="field"><text>🔒</text><input v-model="pwd" password placeholder="密码" /></view>
			<button class="btn y block" @click="doAdminLogin">登 录</button>
			<view class="login-foot"><text @click="admin = false">← 返回普通登录</text></view>
		</block>

		<block v-else>
			<view class="field"><text>📱</text><input v-model="phone" placeholder="请输入手机号" /></view>
			<view v-if="reg" class="field"><text>🔑</text><input v-model="pwd" password placeholder="设置密码" /></view>
			<block v-else>
				<view class="seg">
					<text :class="{ on: mode === 'code' }" @click="mode = 'code'">验证码登录</text>
					<text :class="{ on: mode === 'pwd' }" @click="mode = 'pwd'">密码登录</text>
				</view>
				<view v-if="mode === 'code'" class="code-row">
					<view class="field"><text>🔢</text><input v-model="code" placeholder="验证码" /></view>
					<text class="code-btn" @click="sendCode">获取验证码</text>
				</view>
				<view v-else class="field"><text>🔒</text><input v-model="pwd" password placeholder="请输入密码" /></view>
			</block>
			<button class="btn y block" @click="doLogin">{{ reg ? '注 册' : '登 录' }}</button>
			<view class="login-foot">
				<text @click="reg = !reg">{{ reg ? '已有账号？返回登录' : '注册新账号' }}</text>
				<text @click="toast('找回密码功能待接入')">忘记密码</text>
			</view>
			<view class="admin-entry" @click="admin = true">管理员登录入口</view>
		</block>
	</view>
</template>

<script>
import { state, toast } from '@/store/index.js'
export default {
	data() {
		return { admin: false, reg: false, mode: 'code', phone: '138 0000 1234', code: '', pwd: '123456', account: 'admin' }
	},
	methods: {
		sendCode() { toast('验证码已发送（演示）') },
		doLogin() {
			if (!this.phone) { toast('请输入手机号'); return }
			state.loggedIn = true
			state.role = 'guest'
			uni.reLaunch({ url: '/pages/home/home' })
		},
		doAdminLogin() {
			state.loggedIn = true
			state.role = 'admin'
			uni.reLaunch({ url: '/pages/home/home' })
		},
		toast
	}
}
</script>

<style scoped>
.login { min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 160rpx 48rpx 60rpx; background: var(--bg); }
.logo { font-size: 120rpx; }
h1 { font-size: 48rpx; margin: 16rpx 0 8rpx; }
.slo { font-size: 24rpx; color: var(--muted); margin-bottom: 60rpx; text-align: center; }
.field { width: 100%; }
.seg { display: flex; width: 100%; background: #EFE8DA; border-radius: 999rpx; padding: 6rpx; margin-bottom: 20rpx; }
.seg text { flex: 1; text-align: center; padding: 14rpx; font-size: 26rpx; border-radius: 999rpx; }
.seg text.on { background: #FFF; font-weight: 700; box-shadow: var(--shadow); }
.code-row { display: flex; align-items: center; width: 100%; gap: 12rpx; }
.code-row .field { flex: 1; }
.code-btn { font-size: 24rpx; color: var(--y2); white-space: nowrap; }
.btn { width: 100%; margin-top: 20rpx; }
.login-foot { display: flex; justify-content: space-between; width: 100%; margin-top: 28rpx; font-size: 24rpx; color: var(--y2); }
.admin-entry { margin-top: 80rpx; font-size: 22rpx; color: #B4A992; text-decoration: underline; }
</style>
