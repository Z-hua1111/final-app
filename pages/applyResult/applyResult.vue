<template>
	<view class="page center">
		<view class="card result">
			<view class="ic">⏳</view>
			<h2>申请已提交</h2>
			<view class="muted">我们会在 1-2 个工作日完成审核，请留意消息通知。</view>
			<button class="btn y block" @click="go('/pages/listPage/listPage?type=apply')">查看我的申请</button>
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
.muted { line-height: 1.7; font-size: 25rpx; }
.btn { margin-top: 30rpx; }
</style>
