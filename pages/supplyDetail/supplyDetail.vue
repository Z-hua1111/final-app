<template>
	<view class="page">
		<view class="card detail">
			<view class="ic">📦</view>
			<h2>{{ item.title }}</h2>
			<view class="tag g">{{ item.status }}</view>
			<view class="muted">数量：{{ item.qty }}</view>
			<view class="muted">位置：{{ item.loc }}</view>
			<view class="muted">发布人：{{ item.who }}</view>
			<view class="muted">时间：{{ item.time }}</view>
		</view>
		<view class="pad"><button class="btn y block" @click="contact">联系对接</button></view>
	</view>
</template>
<script>
import { state, toast } from '@/store/index.js'
export default { data() { return { item: {} } }, onLoad() { const all = state.needList.concat(state.donateList); this.item = all[0] || {} }, methods: { contact() { toast('已收到你的对接意向（演示）'); uni.navigateBack() } } }
</script>
<style scoped>
.detail { text-align: center; padding: 48rpx 28rpx; }
.ic { font-size: 100rpx; }
h2 { font-size: 36rpx; margin: 16rpx 0; }
.muted { margin-top: 14rpx; font-size: 25rpx; }
</style>