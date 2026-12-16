<template>
	<view class="page">
		<view class="pad"><text class="muted">全部救助档案 · {{ animals.length }} 只</text></view>
		<view v-for="a in animals" :key="a.id" class="card arch" @click="go('/pages/animal/animal?id=' + a.id)">
			<view class="thumb" :style="{ background: a.bg }">
				<image v-if="a.cover" class="thumb-img" :src="a.cover" mode="aspectFill"></image>
				<text v-else>{{ a.emoji }}</text>
			</view>
			<view class="grow">
				<view class="row"><b>{{ a.name }}</b><status-tag :status="a.status" /></view>
				<view class="muted">{{ a.type }} · {{ a.age }} · {{ a.loc }}</view>
				<view class="muted">{{ a.timeline.length }} 条救助记录</view>
			</view>
			<text class="arrow">›</text>
		</view>
	</view>
</template>
<script>
import { animals } from '@/store/index.js'
import { fetchAnimals } from '@/utils/api.js'
export default {
	data() { return { animals } },
	onShow() { this.loadAnimals() },
	methods: {
		async loadAnimals() {
			try {
				const list = await fetchAnimals()
				if (list && list.length) animals.splice(0, animals.length, ...list)
			} catch (e) {
				console.warn('[档案] 动物列表改用本地数据：', e.message)
			}
		},
		go(url) { uni.navigateTo({ url }) }
	}
}
</script>
<style scoped>
.arch { display: flex; align-items: center; gap: 20rpx; }
.thumb { width: 110rpx; height: 110rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 56rpx; flex: 0 0 auto; overflow: hidden; }
.thumb-img { width: 100%; height: 100%; border-radius: 14rpx; }
.arrow { color: var(--muted); font-size: 36rpx; }
</style>