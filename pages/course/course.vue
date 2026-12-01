<template>
	<view class="page center">
		<view class="player" :style="{ background: c.bg || '#FFE9A8' }"><text class="pe">{{ c.e }}</text><text class="play">▶</text></view>
		<view class="pad"><h2>{{ c.t }}</h2><view class="muted">{{ c.d }}</view></view>
		<view class="skeleton-note">骨架页面：这里是动画/视频播放位，后续接入真实课程资源。</view>
	</view>
</template>
<script>
import { courses } from '@/store/index.js'
export default { data() { return { c: {} } }, onLoad(o) { const c = courses[o.i || 0]; this.c = Object.assign({ bg: ['#FFE9A8','#F5E6C8','#F6E3E8','#E9F2FB'][o.i || 0] }, c) } }
</script>
<style scoped>
.player { height: 480rpx; margin-top: 20rpx; display: flex; align-items: center; justify-content: center; position: relative; }
.pe { font-size: 180rpx; }
.play { position: absolute; width: 100rpx; height: 100rpx; line-height: 100rpx; border-radius: 50%; background: rgba(255,255,255,.85); font-size: 40rpx; text-align: center; }
h2 { font-size: 34rpx; margin: 0 0 10rpx; }
</style>