<template>
	<view class="page">
		<view class="pad"><h2>{{ a.t }}</h2><view class="muted">{{ a.s }}</view></view>
		<view class="card body">{{ a.b }}</view>
	</view>
</template>
<script>
import { articles } from '@/store/index.js'
import { fetchArticleDetail } from '@/utils/api.js'
export default {
	data() { return { a: {} } },
	async onLoad(o) {
		this.a = articles[o.i || 0] || {}
		if ((!this.a.b || !String(this.a.b).trim()) && this.a.id) {
			try {
				const detail = await fetchArticleDetail(this.a.id)
				if (detail && detail.b) this.a = detail
			} catch (e) {
				console.warn('文章详情加载失败：', e && e.message)
			}
		}
	}
}
</script>
<style scoped>
h2 { font-size: 36rpx; line-height: 1.5; margin: 0 0 10rpx; }
.body {
	font-size: 28rpx;
	line-height: 2.1;
	color: #5C5447;
	white-space: pre-wrap;
	word-break: break-word;
	padding: 28rpx;
}
</style>