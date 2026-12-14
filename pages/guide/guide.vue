<template>
	<view class="guide">
		<swiper class="swiper" :current="idx" @change="onChange" :indicator-dots="false">
			<swiper-item v-for="(s, i) in slides" :key="i">
				<view class="poster" :class="'theme-' + s.theme">
					<view class="orb orb-a"></view>
					<view class="orb orb-b"></view>
					<text class="floating-paw paw-a">🐾</text>
					<text class="floating-paw paw-b">🐾</text>
					<text class="watermark">{{ s.emoji }}</text>

					<view class="topline">
						<text class="logo-paw">🐾</text>
						<text>星栖 · 新手引导</text>
					</view>

					<view class="hero">
						<view class="hero-card">
							<text class="hero-emoji">{{ s.emoji }}</text>
						</view>
						<view class="tags">
							<text v-for="tag in s.tags" :key="tag" class="tag-chip">{{ tag }}</text>
						</view>
					</view>

					<view class="copy">
						<text class="kicker">{{ s.kicker }}</text>
						<h2 class="title">{{ s.title }}</h2>
						<p class="desc">{{ s.desc }}</p>
					</view>
				</view>
			</swiper-item>
		</swiper>

		<view class="foot">
			<view class="dots">
				<i v-for="(s, i) in slides" :key="i" :class="{ on: i === idx }"></i>
			</view>
			<button class="next-btn" @click="next">{{ idx === 2 ? '立即加入星栖' : '下一步' }}</button>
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
				{
					theme: 'care',
					emoji: '🐾',
					kicker: '我们的初衷',
					title: '每一只流浪的小生命\n都值得被温柔看见',
					desc: '星栖从关爱动物出发，记录它们的伤痛、饥饿与期待，让每一次求助都被及时看见。',
					tags: ['不忽视', '不遗弃', '持续陪伴']
				},
				{
					theme: 'platform',
					emoji: '🏠',
					kicker: '认识星栖',
					title: '为无家可归的小动物\n牵起一个温暖的家',
					desc: '从发现求助、定位上报，到领养匹配、物资互助，平台把散落的善意连成一张救助网络。',
					tags: ['紧急上报', '领养匹配', '物资互助']
				},
				{
					theme: 'join',
					emoji: '🤝',
					kicker: '一起加入',
					title: '加入星栖\n给它一个安稳的家',
					desc: '一次上报、一份物资、一次申请领养，都可能成为改变小动物一生的开始。',
					tags: ['上报求助', '捐赠物资', '申请领养']
				}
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
.guide {
	position: relative;
	height: 100vh;
	overflow: hidden;
	background: #DD2476;
}

.swiper {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
}

.poster {
	position: relative;
	height: 100%;
	overflow: hidden;
	color: #fff;
	padding: 110rpx 64rpx 230rpx;
	display: flex;
	flex-direction: column;
}

.theme-care {
	background: linear-gradient(160deg, #FF512F 0%, #DD2476 100%);
}

.theme-platform {
	background: linear-gradient(160deg, #0BA360 0%, #3BACB6 100%);
}

.theme-join {
	background: linear-gradient(160deg, #5F2C82 0%, #C471ED 100%);
}

.orb {
	position: absolute;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.14);
}

.orb-a {
	width: 360rpx;
	height: 360rpx;
	top: -120rpx;
	right: -100rpx;
}

.orb-b {
	width: 260rpx;
	height: 260rpx;
	bottom: 160rpx;
	left: -110rpx;
}

.floating-paw {
	position: absolute;
	font-size: 54rpx;
	opacity: 0.35;
}

.paw-a {
	top: 240rpx;
	left: 50rpx;
	transform: rotate(-20deg);
}

.paw-b {
	bottom: 420rpx;
	right: 50rpx;
	transform: rotate(18deg);
}

.watermark {
	position: absolute;
	right: -50rpx;
	top: 170rpx;
	font-size: 380rpx;
	opacity: 0.12;
	pointer-events: none;
}

.topline {
	position: relative;
	z-index: 1;
	display: flex;
	align-items: center;
	gap: 12rpx;
	font-size: 25rpx;
	letter-spacing: 2rpx;
	opacity: 0.95;
}

.logo-paw {
	font-size: 32rpx;
}

.hero {
	position: relative;
	z-index: 1;
	margin-top: 90rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.hero-card {
	width: 260rpx;
	height: 260rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.22);
	border: 1rpx solid rgba(255, 255, 255, 0.35);
	box-shadow: 0 24rpx 60rpx rgba(0, 0, 0, 0.18);
	display: flex;
	align-items: center;
	justify-content: center;
}

.hero-emoji {
	font-size: 120rpx;
}

.tags {
	margin-top: 34rpx;
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 16rpx;
}

.tag-chip {
	padding: 12rpx 26rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.2);
	border: 1rpx solid rgba(255, 255, 255, 0.28);
	font-size: 23rpx;
}

.copy {
	position: relative;
	z-index: 1;
	margin-top: auto;
}

.kicker {
	display: inline-block;
	padding: 10rpx 24rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.22);
	font-size: 24rpx;
	letter-spacing: 2rpx;
}

.title {
	font-size: 44rpx;
	font-weight: 800;
	line-height: 1.38;
	margin: 28rpx 0 20rpx;
	white-space: pre-line;
}

.desc {
	margin: 0;
	font-size: 27rpx;
	line-height: 1.8;
	opacity: 0.92;
}

.foot {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 2;
	padding: 40rpx 60rpx calc(60rpx + env(safe-area-inset-bottom));
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 32rpx;
}

.dots {
	display: flex;
	gap: 12rpx;
}

.dots i {
	width: 14rpx;
	height: 14rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.45);
}

.dots i.on {
	width: 44rpx;
	border-radius: 8rpx;
	background: #FFD34D;
}

.next-btn {
	width: 420rpx;
	height: 92rpx;
	line-height: 92rpx;
	border: 0;
	border-radius: 999rpx;
	background: #FFD34D;
	color: #3B2A12;
	font-size: 30rpx;
	font-weight: 700;
	box-shadow: 0 18rpx 36rpx rgba(0, 0, 0, 0.2);
}

.next-btn::after {
	border: 0;
}
</style>
