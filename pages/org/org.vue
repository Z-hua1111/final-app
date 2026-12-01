<template>
	<view class="page">
		<view class="hero"><view class="ic">🏢</view><view class="grow"><b>星栖社区救助站</b><view class="muted">已认证机构 · 负责人 老陈</view></view><text class="tag g">已认证</text></view>
		<view class="grid">
			<view v-for="m in menus" :key="m[2]" class="cell" @click="go(m[2])"><text class="ci">{{ m[0] }}</text><text>{{ m[1] }}</text></view>
		</view>
		<view class="card">
			<b>数据概览</b>
			<view class="row" style="margin-top:20rpx"><view class="stat"><b>12</b><span>在管动物</span></view><view class="stat"><b>5</b><span>待领养</span></view><view class="stat"><b>8</b><span>待处理上报</span></view></view>
		</view>
	</view>
</template>
<script>
export default { data() { return { menus: [
	['📋', '档案编辑', '/pages/archives/archives'],
	['🐾', '上架领养', '/pages/adopt/adopt'],
	['📦', '物资管理', '/pages/supply/supply'],
	['📮', '上报处理', '/pages/listPage/listPage?type=report']
] } }, methods: { go(url) { uni.navigateTo({ url }) } } }
</script>
<style scoped>
.hero { display: flex; align-items: center; gap: 20rpx; background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 40rpx 28rpx; border-radius: 0 0 32rpx 32rpx; }
.ic { font-size: 72rpx; }
.grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12rpx; margin: 24rpx 28rpx; }
.cell { background: #FFF; border-radius: 16rpx; padding: 20rpx 8rpx; text-align: center; font-size: 22rpx; box-shadow: var(--shadow); }
.ci { display: block; font-size: 44rpx; margin-bottom: 8rpx; }
.stat { flex: 1; text-align: center; }
.stat b { display: block; font-size: 34rpx; }
.stat span { font-size: 22rpx; color: var(--muted); }
</style>