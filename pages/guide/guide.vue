<template>
	<view class="guide">
		<swiper class="swiper" :current="idx" @change="onChange" :indicator-dots="false">
			<swiper-item v-for="(s, i) in slides" :key="i">
				<view class="slide">
					<view class="g-emoji">{{ s[0] }}</view>
					<h2>{{ s[1] }}</h2>
					<p>{{ s[2] }}</p>
				</view>
			</swiper-item>
		</swiper>
		<view class="foot">
			<view class="dots"><i v-for="(s, i) in slides" :key="i" :class="{ on: i === idx }"></i></view>
			<button class="btn y block" style="width:400rpx" @click="next">{{ idx === 2 ? '立即体验' : '下一步' }}</button>
		</view>
	</view>
</template>

<script>
import { state } from '@/store/index.js'
export default {
	data() {
		return {
			idx: 0,
			slides: [
				['📮', '一键上报救助', '拍照定位，三步之内完成流浪动物上报'],
				['📋', '领养匹配预审', '情景问卷，筛选真正适合的领养人'],
				['📦', '就近物资互助', '点对点交换，让每一份爱心都落到实处']
			]
		}
	},
	methods: {
		onChange(e) { this.idx = e.detail.current },
		next() {
			if (this.idx < 2) { this.idx++; return }
			state.guideSeen = true
			uni.reLaunch({ url: '/pages/login/login' })
		}
	}
}
</script>

<style scoped>
.guide { height: 100vh; display: flex; flex-direction: column; background: var(--bg); }
.swiper { flex: 1; }
.slide { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 0 60rpx; }
.g-emoji { font-size: 180rpx; }
h2 { font-size: 40rpx; margin: 30rpx 0 16rpx; }
p { font-size: 26rpx; color: var(--muted); text-align: center; line-height: 1.7; }
.foot { padding: 40rpx 60rpx 100rpx; display: flex; flex-direction: column; align-items: center; gap: 32rpx; }
.dots { display: flex; gap: 12rpx; }
.dots i { width: 14rpx; height: 14rpx; border-radius: 50%; background: #DDD5C4; }
.dots i.on { background: var(--y2); width: 40rpx; border-radius: 7rpx; }
</style>
