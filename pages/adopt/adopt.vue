<template>
	<view class="page adopt-page">
		<!-- 顶部窄黄区，与首页顶部黄区高度和水印语言一致 -->
		<view class="hero">
			<view class="hero-watermark"><image src="/static/icons/paw.svg" mode="aspectFit"></image></view>
			<view class="hero-row">
				<view class="title-paw"><image src="/static/icons/map-paw.svg" mode="aspectFit"></image></view>
				<view class="grow">
					<h2 class="title">待领养</h2>
					<p class="sub">2 只毛孩子等待领养 · 3 只已找到家</p>
				</view>
			</view>
		</view>

		<!-- 分类筛选：放在黄区下方的白色区域 -->
		<view class="filter">
			<text v-for="t in types" :key="t" class="chip" :class="{ on: state.adoptType === t }" @click="state.adoptType = t">{{ t }}</text>
		</view>

		<view class="grid2">
			<animal-card v-for="a in filtered" :key="a.id" :animal="a" @click="go('/pages/animal/animal?id=' + a.id)" />
		</view>
		<view v-if="filtered.length === 0" class="empty muted">该分类暂无待领养动物</view>

		<view class="guide-card" @click="goMap">
			<view class="guide-icon">
				<image src="/static/icons/map-paw.svg" mode="aspectFit"></image>
			</view>
			<view class="guide-text">没找到合适的？去救助地图看看附近待救助的毛孩子 <text class="guide-arrow">→</text></view>
		</view>
		<view style="height:140rpx"></view>
	</view>
</template>

<script>
import { state, animals } from '@/store/index.js'
import { fetchAnimals } from '@/utils/api.js'
export default {
	data() {
		return { state, animals: animals.slice(), types: ['全部', '猫', '狗', '其他'] }
	},
	computed: {
		filtered() {
			return this.animals.filter(a => a.status === '待领养' && (this.state.adoptType === '全部' || a.type === this.state.adoptType))
		}
	},
	onShow() {
		this.loadAnimals()
	},
	methods: {
		async loadAnimals() {
			try {
				const list = await fetchAnimals()
				if (list && list.length) this.animals = list
			} catch (e) {
				console.warn('[领养] 动物列表改用本地数据：', e.message)
			}
		},
		go(url) { uni.navigateTo({ url }) },
		goMap() { uni.switchTab({ url: '/pages/map/map' }) }
	}
}
</script>

<style scoped>
.adopt-page { background: var(--bg); }
.hero { position: relative; overflow: hidden; background: #FFF4DC; padding: 48rpx 28rpx 56rpx; border-radius: 0 0 36rpx 36rpx; }
.hero-watermark { position: absolute; right: 16rpx; top: 58%; width: 168rpx !important; height: 168rpx !important; opacity: 0.2; }
.hero-watermark image { width: 100% !important; height: 100% !important; display: block; }
.hero-row { position: relative; z-index: 1; display: flex; align-items: center; gap: 16rpx; }
.title-paw { width: 28rpx !important; height: 28rpx !important; opacity: 0.65; flex: 0 0 auto; }
.title-paw image { width: 100% !important; height: 100% !important; display: block; }
.title { font-size: 38rpx; margin: 0; line-height: 1.2; font-weight: 700; }
.sub { font-size: 24rpx; color: #8C8272; margin: 8rpx 0 0; }
.filter { display: flex; gap: 16rpx; margin: 24rpx 28rpx 0; }
.filter .chip { padding: 12rpx 28rpx; border-radius: 999rpx; background: #FFF; border: 1rpx solid var(--line); color: var(--muted); font-size: 24rpx; }
.filter .chip.on { background: var(--y2); border-color: var(--y2); color: #FFF; font-weight: 400; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; margin: 24rpx 28rpx 0; }
.guide-card { display: flex; align-items: center; gap: 18rpx; margin: 24rpx 28rpx 0; background: #FFF; border: 1rpx solid var(--line); border-radius: 24rpx; padding: 24rpx; box-shadow: var(--shadow); }
.guide-icon { width: 72rpx; height: 72rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; }
.guide-icon image { width: 44rpx !important; height: 44rpx !important; display: block; }
.guide-text { flex: 1; min-width: 0; font-size: 26rpx; color: var(--text); line-height: 1.5; }
.guide-arrow { color: var(--y2); font-weight: 400; }
.empty { text-align: center; padding: 60rpx 0; }
</style>
