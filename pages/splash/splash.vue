<template>
	<view class="splash">
		<text class="skip" @click="next">跳过</text>
		<view class="logo">🐾</view>
		<h1>星栖</h1>
		<view class="slo">给流浪毛孩子一处可以栖息的家</view>
		<view class="loader"></view>
	</view>
</template>

<script>
import { state } from '@/store/index.js'
export default {
	onLoad() {
		this.timer = setTimeout(() => this.next(), 1500)
	},
	onUnload() {
		clearTimeout(this.timer)
	},
	methods: {
		next() {
			clearTimeout(this.timer)
			if (state.loggedIn) uni.reLaunch({ url: '/pages/home/home' })
			else if (state.guideSeen) uni.reLaunch({ url: '/pages/login/login' })
			else uni.reLaunch({ url: '/pages/guide/guide' })
		}
	}
}
</script>

<style scoped>
.splash { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: linear-gradient(180deg,#FFF6DF,#FFE9A8); position: relative; }
.skip { position: absolute; right: 40rpx; top: 90rpx; font-size: 26rpx; color: #8C8272; }
.logo { font-size: 140rpx; }
h1 { font-size: 60rpx; margin: 20rpx 0 10rpx; letter-spacing: 8rpx; }
.slo { font-size: 26rpx; color: #8C8272; }
.loader { width: 48rpx; height: 48rpx; border: 5rpx solid rgba(0,0,0,.1); border-top-color: var(--y2); border-radius: 50%; margin-top: 60rpx; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
