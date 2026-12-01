<template>
	<view class="page">
		<view class="card">
			<h2>星栖领养公约</h2>
			<view v-for="(c, i) in clauses" :key="i" class="clause"><b>{{ i + 1 }}. {{ c.t }}</b><view class="muted">{{ c.d }}</view></view>
		</view>
		<view class="pad">
			<label class="agree"><checkbox :checked="checked" @click="checked = !checked" color="#FFB300" /> 我已阅读并同意以上公约</label>
			<button class="btn y block" :disabled="!checked" @click="confirm">确认并继续</button>
		</view>
	</view>
</template>
<script>
import { toast } from '@/store/index.js'
export default { data() { return { checked: false, clauses: [
	{ t: '科学喂养', d: '定期疫苗驱虫，按成长阶段合理喂养，不盲目投喂。' },
	{ t: '适龄绝育', d: '在合适时机完成绝育，避免无序繁殖。' },
	{ t: '不弃养', d: '如遇不可抗因素无法继续饲养，须联系平台协助转领养，不得自行弃养。' },
	{ t: '配合回访', d: '配合 1 周 / 1 月 / 3 月三次回访，提交近况打卡。' }
] } }, methods: { confirm() { toast('公约已确认'); uni.navigateTo({ url: '/pages/visit/visit' }) } } }
</script>
<style scoped>
h2 { font-size: 34rpx; margin: 0 0 20rpx; }
.clause { margin-bottom: 24rpx; font-size: 26rpx; line-height: 1.6; }
.agree { display: flex; align-items: center; gap: 12rpx; font-size: 26rpx; margin-bottom: 24rpx; }
</style>