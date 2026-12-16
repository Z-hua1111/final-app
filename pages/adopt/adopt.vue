<template>
	<view class="page adopt-page">
		<!-- 渐变头部，与首页风格统一 -->
		<view class="hero">
			<view class="hero-row">
				<text class="paw">🐾</text>
				<view class="grow">
					<h2 class="title">待领养</h2>
					<p class="sub">给它们一个家，从认识开始</p>
				</view>
			</view>
			<!-- 分类筛选 -->
			<view class="filter">
				<text v-for="t in types" :key="t" class="chip" :class="{ on: state.adoptType === t }" @click="state.adoptType = t">{{ t }}</text>
			</view>
		</view>

		<!-- 结果统计 -->
		<view class="stat-bar">
			<text>共 {{ filtered.length }} 位毛孩子正在等待一个家</text>
		</view>

		<view class="grid2">
			<animal-card v-for="a in filtered" :key="a.id" :animal="a" @click="go('/pages/animal/animal?id=' + a.id)" />
		</view>
		<view v-if="filtered.length === 0" class="empty muted">该分类暂无待领养动物</view>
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
		go(url) { uni.navigateTo({ url }) }
	}
}
</script>

<style scoped>
.adopt-page { background: var(--bg); }
.hero { background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 60rpx 28rpx 34rpx; border-radius: 0 0 36rpx 36rpx; }
.hero-row { display: flex; align-items: center; gap: 16rpx; }
.paw { font-size: 48rpx; line-height: 1; }
.title { font-size: 40rpx; margin: 0; line-height: 1.2; }
.sub { font-size: 24rpx; color: #8C8272; margin: 8rpx 0 0; }
.filter { display: flex; gap: 16rpx; margin-top: 30rpx; }
.filter .chip { background: rgba(255,255,255,.9); border-color: rgba(255,226,160,.9); }
.filter .chip.on { background: var(--y); border-color: var(--y); color: #4A3808; font-weight: 700; }
.stat-bar { display: flex; align-items: center; margin: 26rpx 30rpx 18rpx; font-size: 24rpx; color: #8C8272; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; margin: 0 28rpx; }
.empty { text-align: center; padding: 60rpx 0; }
</style>
