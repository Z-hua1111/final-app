<template>
	<view class="guide">
		<!-- 背景柔光装饰（缓慢呼吸） -->
		<view class="glow glow-a"></view>
		<view class="glow glow-b"></view>
		<!-- 漂浮微粒，增加空气感 -->
		<text class="spark spark-1">✦</text>
		<text class="spark spark-2">🐾</text>
		<text class="spark spark-3">✧</text>

		<!-- 顶部栏 -->
		<view class="topbar">
			<view class="brand"><text class="paw">🐾</text><text>星栖 · 新手引导</text></view>
			<view class="skip" hover-class="skip-hover" @click="finish">跳过引导</view>
		</view>

		<!-- 滑动区：插画独立图 + 文字代码 -->
		<swiper class="swiper" :current="idx" @changing="onChanging" @change="onChange" :indicator-dots="false" :duration="500">
			<swiper-item v-for="(s, i) in slides" :key="i">
				<view class="slide">
					<view class="stage">
						<image class="art" :src="s.image" mode="aspectFit"></image>
					</view>
					<view class="content" :class="{ show: idx === i }">
						<view class="badge"><text class="bdot"></text>{{ s.badge }}<text class="bdot"></text></view>
						<text class="title">{{ s.title }}</text>
						<text class="sub">{{ s.sub }}</text>
					</view>
				</view>
			</swiper-item>
		</swiper>

		<!-- 底部操作 -->
		<view class="footer">
			<view class="btn" hover-class="btn-hover" @click="next">
				<text>{{ slides[idx].btn }}</text>
				<text class="arrow">→</text>
			</view>
			<view class="dots">
				<view v-for="(s, i) in slides" :key="i" class="dot" :class="{ on: idx === i }" @click="go(i)"></view>
			</view>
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
					image: '/static/guide/art-1.png',
					badge: '我们的初衷',
					title: '每一只流浪的小生命\n都值得被温柔看见',
					sub: '星栖从关爱动物出发，让每一次求助都被及时看见',
					btn: '下一步'
				},
				{
					image: '/static/guide/art-2.png',
					badge: '认识星栖',
					title: '为无家可归的小动物\n牵起一个温暖的家',
					sub: '从发现求助到领养对接，把散落的善意连成救助网络',
					btn: '下一步'
				},
				{
					image: '/static/guide/art-3.png',
					badge: '一起加入',
					title: '加入星栖\n给它一个安稳的家',
					sub: '一次上报、一份物资、一次领养，都可能改变它的一生',
					btn: '立即加入星栖'
				}
			]
		}
	},
	onLoad() {
		// 首屏文字入场动画
		this.$nextTick(() => {})
	},
	methods: {
		onChanging(e) {
			this.idx = e.detail.current
		},
		onChange(e) {
			this.idx = e.detail.current
		},
		go(i) {
			this.idx = i
		},
		next() {
			if (this.idx < this.slides.length - 1) {
				this.idx++
				return
			}
			this.finish()
		},
		finish() {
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
	background: linear-gradient(165deg, #fffaf1 0%, #fff5e6 46%, #fff8ee 100%);
	display: flex;
	flex-direction: column;
}

/* 背景柔光：缓慢呼吸 */
.glow { position: absolute; border-radius: 50%; pointer-events: none; z-index: 0; }
.glow-a {
	width: 440rpx; height: 440rpx; right: -120rpx; top: 90rpx;
	background: radial-gradient(circle, #ffe6b0, transparent 70%); opacity: .7;
	animation: breathe 7s ease-in-out infinite;
}
.glow-b {
	width: 560rpx; height: 300rpx; left: -140rpx; bottom: 220rpx;
	background: radial-gradient(circle, #ffe2c4, transparent 70%); opacity: .55;
	animation: breathe 9s ease-in-out infinite reverse;
}
@keyframes breathe {
	0%, 100% { transform: scale(1); }
	50% { transform: scale(1.16); }
}

/* 漂浮微粒 */
.spark { position: absolute; z-index: 1; pointer-events: none; }
.spark-1 { top: 18%; left: 10%; font-size: 34rpx; color: #f0b43e; opacity: .5; animation: drift 6s ease-in-out infinite; }
.spark-2 { top: 36%; right: 9%; font-size: 30rpx; opacity: .35; animation: drift 7.5s ease-in-out infinite 1s; }
.spark-3 { bottom: 30%; left: 13%; font-size: 28rpx; color: #f0b43e; opacity: .45; animation: drift 8.5s ease-in-out infinite 2s; }
@keyframes drift {
	0%, 100% { transform: translateY(0) rotate(0); }
	50% { transform: translateY(-26rpx) rotate(14deg); }
}

/* 顶部栏 */
.topbar {
	position: relative;
	z-index: 3;
	flex: 0 0 auto;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: calc(44rpx + env(safe-area-inset-top)) 48rpx 8rpx;
}
.brand { display: flex; align-items: center; gap: 14rpx; font-size: 30rpx; font-weight: 800; color: #4a3016; letter-spacing: 2rpx; }
.paw { font-size: 40rpx; }
.skip {
	font-size: 24rpx;
	color: #a07f52;
	background: rgba(255, 255, 255, .7);
	border: 1rpx solid rgba(190, 150, 90, .25);
	padding: 12rpx 26rpx;
	border-radius: 32rpx;
	transition: transform .14s ease, opacity .14s ease;
}
.skip-hover { transform: scale(.94); opacity: .75; }

/* 滑动区 */
.swiper {
	position: relative;
	z-index: 2;
	flex: 1 1 auto;
	min-height: 0;
}
.slide {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	padding: 0 52rpx;
}

/* 插画区：等比完整显示 + 轻轻浮动 */
.stage {
	flex: 1 1 auto;
	min-height: 0;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	padding-top: 8rpx;
}
.art {
	width: 100%;
	height: 100%;
	filter: drop-shadow(0 14rpx 22rpx rgba(150, 105, 40, .14));
	animation: floaty 4.5s ease-in-out infinite;
}
@keyframes floaty {
	0%, 100% { transform: translateY(0); }
	50% { transform: translateY(-16rpx); }
}

/* 文字区：当前屏逐条浮现 */
.content {
	flex: 0 0 auto;
	text-align: center;
	padding-bottom: 8rpx;
}
.show .badge { animation: rise .5s .05s both; }
.show .title { animation: rise .5s .12s both; }
.show .sub { animation: rise .5s .2s both; }
@keyframes rise {
	from { opacity: 0; transform: translateY(30rpx); }
	to { opacity: 1; transform: translateY(0); }
}
.badge {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	font-weight: 700;
	color: #a57a30;
	background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,248,228,.95) 12%, rgba(255,248,228,.95) 88%, rgba(255,255,255,0));
	padding: 10rpx 34rpx;
	border-radius: 32rpx;
	letter-spacing: 4rpx;
}
.bdot { width: 10rpx; height: 10rpx; border-radius: 50%; background: #f0b43e; flex: 0 0 auto; }
.bdot:first-child { margin-right: 14rpx; }
.bdot:last-child { margin-left: 14rpx; }
.title {
	display: block;
	margin: 22rpx 0 16rpx;
	color: #4a3016;
	font-size: 52rpx;
	line-height: 1.36;
	font-weight: 900;
	letter-spacing: 1rpx;
	white-space: pre-line;
}
.sub {
	display: block;
	color: #9c8060;
	font-weight: 500;
	font-size: 28rpx;
	line-height: 1.75;
}

/* 底部操作 */
.footer {
	position: relative;
	z-index: 3;
	flex: 0 0 auto;
	padding: 16rpx 52rpx calc(48rpx + env(safe-area-inset-bottom));
}
.btn {
	width: 100%;
	height: 100rpx;
	border-radius: 76rpx;
	background: linear-gradient(135deg, #ffd75f, #ffb421);
	color: #5a3a0e;
	font-weight: 900;
	letter-spacing: 4rpx;
	font-size: 34rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 14rpx 30rpx rgba(255, 166, 25, .42), inset 0 3rpx 0 rgba(255, 255, 255, .55);
	transition: transform .15s ease, box-shadow .15s ease, opacity .15s ease;
}
.btn-hover { transform: scale(.97); opacity: .92; }
.arrow {
	margin-left: 16rpx;
	display: inline-block;
	animation: nudge 2.6s ease-in-out infinite;
}
@keyframes nudge {
	0%, 100% { transform: translateX(0); }
	50% { transform: translateX(8rpx); }
}
.dots {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 28rpx;
	height: 16rpx;
}
.dot {
	width: 14rpx;
	height: 14rpx;
	border-radius: 8rpx;
	background: #e6cfa8;
	transition: all .3s ease;
}
.dot + .dot { margin-left: 16rpx; }
.dot.on { width: 52rpx; background: #ffb82e; }
</style>
