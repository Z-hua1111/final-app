<template>
	<view class="page">
		<view class="pad"><h2 class="title">选择认证身份</h2><view class="muted">认证后可解锁对应工作台能力</view></view>
		<view v-for="t in types" :key="t.k" class="card type-card" @click="go('/pages/certForm/certForm?type=' + t.k)">
			<text class="ti">{{ t.e }}</text><view class="grow"><b>{{ t.n }}</b><view class="muted">{{ t.d }}</view></view><text class="arrow">›</text>
		</view>
	</view>
</template>
<script>
export default { data() { return { types: [
	{ k: 'volunteer', e: '🦺', n: '志愿者', d: '参与救助、转运、回访' },
	{ k: 'org', e: '🏢', n: '救助机构', d: '管理档案、上架领养' },
	{ k: 'resident', e: '👤', n: '普通居民', d: '上报与物资互助' }
] } }, methods: { go(url) { uni.navigateTo({ url }) } } }
</script>
<style scoped>
.title { font-size: 32rpx; margin: 0 0 8rpx; }
.type-card { display: flex; align-items: center; gap: 20rpx; }
.ti { font-size: 56rpx; }
.arrow { color: var(--muted); font-size: 36rpx; }
</style>