<template>
	<view class="page adopt-page">
		<view class="status-hold"></view>
		<view class="head">
			<h2>🐾 待领养</h2>
			<p class="muted">给它们一个家，从认识开始</p>
		</view>
		<view class="filter">
			<text v-for="t in types" :key="t" class="chip" :class="{ on: state.adoptType === t }" @click="state.adoptType = t">{{ t }}</text>
		</view>
		<view class="grid2">
			<animal-card v-for="a in filtered" :key="a.id" :animal="a" @click="go('/pages/animal/animal?id=' + a.id)" />
		</view>
		<view v-if="filtered.length === 0" class="empty muted">该分类暂无待领养动物</view>
		<view class="skeleton-note">骨架页面：筛选类型已接好，后续可在这里加「网格/列表切换」和排序。</view>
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
.status-hold { height: 60rpx; background: #EEE6D6; }
.head { padding: 12rpx 28rpx 0; }
.head h2 { font-size: 40rpx; margin: 0; }
.filter { display: flex; gap: 16rpx; padding: 24rpx 28rpx; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; margin: 0 28rpx; }
.empty { text-align: center; padding: 60rpx 0; }
</style>
