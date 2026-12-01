<template>
	<view class="page center">
		<view class="card result">
			<view class="ic">✅</view>
			<h2>预审通过</h2>
			<view class="muted">感谢你认真填写问卷，你的居住条件与养宠计划匹配度良好。</view>
			<view class="score"><b>86</b><span>匹配分</span></view>
			<view class="muted">下一步：确认领养公约 → 预约线下见面 → 签订领养协议</view>
			<button class="btn y block" @click="go('/pages/agreement/agreement')">查看领养公约</button>
			<button class="btn ghost block" style="margin-top:16rpx" @click="go('/pages/adopt/adopt')">返回领养列表</button>
		</view>
	</view>
</template>
<script>
export default { methods: { go(url) { uni.redirectTo({ url }) } } }
</script>
<style scoped>
.result { margin-top: 80rpx; padding: 48rpx 36rpx; }
.ic { font-size: 110rpx; }
h2 { font-size: 40rpx; margin: 20rpx 0; }
.score { margin: 30rpx 0; }
.score b { display: block; font-size: 80rpx; color: var(--y2); }
.score span { font-size: 24rpx; color: var(--muted); }
.muted { line-height: 1.7; font-size: 25rpx; }
.btn { margin-top: 30rpx; }
</style>