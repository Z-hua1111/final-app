<template>
	<view class="page">
		<view v-for="v in visits" :key="v.t" class="card visit">
			<view class="row"><view class="badge">{{ v.t }}</view><b>{{ v.title }}</b><view class="grow"></view><status-tag :status="v.done ? '已完成' : '待打卡'" /></view>
			<view class="muted">{{ v.desc }}</view>
			<button v-if="!v.done" class="btn y" size="mini" @click="check(v)">去打卡</button>
		</view>
	</view>
</template>
<script>
import { toast } from '@/store/index.js'
export default { data() { return { visits: [
	{ t: '1 周', title: '适应期回访', desc: '记录到家第一周的适应情况', done: false },
	{ t: '1 月', title: '稳定期回访', desc: '饮食习惯与健康状态', done: false },
	{ t: '3 月', title: '长期回访', desc: '绝育计划与家庭融入', done: false }
] } }, methods: { check(v) { v.done = true; toast(v.title + '打卡成功') } } }
</script>
<style scoped>
.visit .muted { margin: 12rpx 0; font-size: 24rpx; }
.badge { background: var(--y-soft); color: #8A6A12; border-radius: 10rpx; padding: 8rpx 14rpx; font-size: 22rpx; }
.visit .btn.y {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	text-align: center;
	line-height: 1;
	min-width: 160rpx;
}
</style>