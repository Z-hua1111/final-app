<template>
	<view class="page">
		<view class="pad"><h2>{{ a.t }}</h2><view class="muted">{{ a.s }}</view></view>
		<view class="card body">{{ a.b }}</view>
	</view>
</template>
<script>
import { articles } from '@/store/index.js'
export default { data() { return { a: {} } }, onLoad(o) { this.a = articles[o.i || 0] } }
</script>
<style scoped>
h2 { font-size: 36rpx; line-height: 1.5; margin: 0 0 10rpx; }
.body { font-size: 27rpx; line-height: 2; color: #5C5447; }
</style>