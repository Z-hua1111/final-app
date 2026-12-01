<template>
	<view class="page">
		<view class="pad"><h2 class="title">{{ title }}</h2></view>
		<view v-for="(a, i) in animals" :key="i" class="card arch" @click="open(a)">
			<view class="thumb" :style="{ background: a.bg }">{{ a.emoji }}</view>
			<view class="grow"><b>{{ a.name }}</b><view class="muted">{{ a.desc }}</view></view>
			<text class="arrow">›</text>
		</view>
	</view>
</template>
<script>
import { animals } from '@/store/index.js'
export default { data() { return { animals, type: 'report' } }, computed: { title() { return { report: '我的上报', fav: '我的收藏', archive: '我的档案' }[this.type] || '列表' } }, onLoad(o) { this.type = o.type || 'report' }, methods: { open(a) { uni.navigateTo({ url: '/pages/animal/animal?id=' + a.id }) } } }
</script>
<style scoped>
.title { font-size: 32rpx; margin: 0; }
.arch { display: flex; align-items: center; gap: 20rpx; }
.thumb { width: 100rpx; height: 100rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 52rpx; flex: 0 0 auto; }
.muted { font-size: 23rpx; margin-top: 6rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.arrow { color: var(--muted); font-size: 36rpx; }
</style>