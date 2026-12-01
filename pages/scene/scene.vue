<template>
	<view class="page">
		<view v-if="idx < questions.length" class="page">
			<view class="pad"><text class="tag y">第 {{ idx + 1 }} / {{ questions.length }} 题</text><text class="muted"> 得分 {{ score }}</text></view>
			<view class="card">
				<h2 class="q">{{ questions[idx].q }}</h2>
				<view v-for="(o, i) in questions[idx].o" :key="i" class="option" :class="{ on: picked === i }" @click="pick(i)">{{ o }}</view>
			</view>
			<view class="pad"><button class="btn y block" :disabled="picked < 0" @click="next">{{ idx === questions.length - 1 ? '查看结果' : '下一题' }}</button></view>
		</view>
		<view v-else class="page center">
			<view class="card"><view class="ic">🎉</view><h2>答题完成</h2><view class="muted">你的得分：{{ score }} / {{ questions.length }}</view><button class="btn y block" @click="restart">再答一次</button></view>
		</view>
	</view>
</template>
<script>
import { sceneQs } from '@/store/index.js'
export default { data() { return { questions: sceneQs, idx: 0, picked: -1, score: 0 } }, methods: {
	pick(i) { this.picked = i },
	next() { if (this.picked === this.questions[this.idx].a) this.score++; this.idx++; this.picked = -1 },
	restart() { this.idx = 0; this.score = 0; this.picked = -1 }
} }
</script>
<style scoped>
.q { font-size: 30rpx; line-height: 1.6; margin: 0 0 20rpx; }
.option { border: 1rpx solid var(--line); border-radius: 14rpx; padding: 24rpx; margin-top: 16rpx; font-size: 26rpx; background: #FFF; }
.option.on { border-color: var(--y); background: var(--y-soft); font-weight: 700; }
.ic { font-size: 100rpx; }
</style>