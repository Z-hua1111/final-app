<template>
	<view class="page">
		<view v-if="!type" class="pad">
			<h2 class="title">选择你的居住身份</h2>
			<view v-for="t in types" :key="t.k" class="card type-card" @click="start(t.k)">
				<text class="ti">{{ t.e }}</text><view class="grow"><b>{{ t.n }}</b><view class="muted">{{ t.d }}</view></view><text class="arrow">›</text>
			</view>
		</view>
		<block v-else>
			<view class="pad"><text class="tag y">第 {{ idx + 1 }} / {{ questions.length }} 题</text></view>
			<view class="card">
				<h2 class="title">{{ q.q }}</h2>
				<view v-for="(o, i) in q.o" :key="i" class="option" :class="{ on: answers[idx] === i }" @click="answers[idx] = i">{{ o }}</view>
			</view>
			<view class="pad row">
				<button class="btn ghost" style="flex:1" @click="idx = Math.max(0, idx - 1)">上一题</button>
				<button class="btn y" style="flex:1" @click="next">{{ idx === questions.length - 1 ? '提交' : '下一题' }}</button>
			</view>
		</block>
	</view>
</template>
<script>
import { state, quizSet, toast } from '@/store/index.js'
import { submitApplication } from '@/utils/api.js'
export default {
	data() { return { animalId: '', type: null, idx: 0, answers: {}, submitting: false, types: [
		{ k: 'rent', e: '🏠', n: '租房族', d: '租住房屋，需确认房东与室友' },
		{ k: 'student', e: '🎓', n: '学生党', d: '宿舍或校外租房，考虑毕业安排' },
		{ k: 'owner', e: '🏡', n: '自有住房', d: '自有房产，家庭意见统一' }
	] } },
	onLoad(options) {
		this.animalId = (options && options.id) || ''
	},
	computed: {
		questions() { return quizSet[this.type] || [] },
		q() { return this.questions[this.idx] || { q: '', o: [] } }
	},
	methods: {
		start(k) { this.type = k; this.idx = 0; this.answers = {} },
		async next() {
			if (this.idx < this.questions.length - 1) { this.idx++; return }
			await this.submit()
		},
		/** 把答案拼成一段文字，作为申请理由存进数据库 */
		answerText() {
			return this.questions.map((q, i) => {
				const o = q.o[this.answers[i]]
				return (i + 1) + '. ' + q.q + ' → ' + (o === undefined ? '未作答' : o)
			}).join('\n')
		},
		async submit() {
			const user = state.user
			if (!user) {
				toast('请先登录再提交申请')
				uni.navigateTo({ url: '/pages/login/login' })
				return
			}
			if (this.submitting) return
			this.submitting = true
			try {
				await submitApplication({
					animalId: this.animalId || 'a1',
					userId: user.id,
					name: user.nickname || user.phone,
					phone: user.phone,
					reason: '领养问卷（' + this.type + '）\n' + this.answerText()
				})
				toast('问卷已提交，申请进入审核')
				setTimeout(() => uni.redirectTo({ url: '/pages/applyResult/applyResult' }), 800)
			} catch (e) {
				toast('提交失败：' + (e.message || '未知错误'))
			} finally {
				this.submitting = false
			}
		}
	}
}
</script>
<style scoped>
.title { font-size: 32rpx; margin: 0 0 16rpx; }
.type-card { display: flex; align-items: center; gap: 20rpx; }
.ti { font-size: 60rpx; }
.arrow { color: var(--muted); font-size: 36rpx; }
.option { border: 1rpx solid var(--line); border-radius: 14rpx; padding: 24rpx; margin-top: 16rpx; font-size: 26rpx; background: #FFF; }
.option.on { border-color: var(--y); background: var(--y-soft); font-weight: 700; }
</style>