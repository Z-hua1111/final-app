<template>
	<view class="guide">
		<swiper class="swiper" :current="idx" @change="onChange" :indicator-dots="false">
			<swiper-item v-for="(s, i) in slides" :key="i">
				<view class="poster-wrap">
					<image class="poster" :src="s.image" mode="scaleToFill"></image>
				</view>
			</swiper-item>
		</swiper>

		<view class="next-hit" @click="next"></view>
	</view>
</template>

<script>
import { state } from '@/store/index.js'

export default {
	data() {
		return {
			idx: 0,
			slides: [
				{ image: '/static/guide/guide-1.jpg' },
				{ image: '/static/guide/guide-2.jpg' },
				{ image: '/static/guide/guide-3.jpg' }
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
	background: #FAF8F3;
}

.swiper {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	height: 100vh;
}

.poster-wrap {
	width: 100%;
	height: 100%;
	overflow: hidden;
}

.poster {
	width: 100% !important;
	height: 100% !important;
}

.next-hit {
	position: absolute;
	left: 22%;
	right: 22%;
	bottom: 10%;
	height: 12%;
	z-index: 2;
}
</style>
