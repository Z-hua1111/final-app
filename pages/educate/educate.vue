<template>
	<view class="page">
		<view class="seg">
			<text v-for="t in tabs" :key="t.k" :class="{ on: state.eduTab === t.k }" @click="state.eduTab = t.k">{{ t.n }}</text>
		</view>
		<block v-if="state.eduTab === 'animation'">
			<view v-for="(c, i) in courses" :key="i" class="card course" @click="go('/pages/course/course?i=' + i)">
				<text class="ci">{{ c.e }}</text><view class="grow"><b>{{ c.t }}</b><view class="muted">{{ c.d }}</view></view><text class="arrow">›</text>
			</view>
		</block>
		<block v-else-if="state.eduTab === 'qa'">
			<view class="card center"><view class="ic">💬</view><h2>领养情景问答</h2><view class="muted">用真实场景检验你是否准备好了</view><button class="btn y block" @click="go('/pages/scene/scene')">开始答题</button></view>
		</block>
		<block v-else>
			<view v-for="(a, i) in articles" :key="i" class="card art" @click="go('/pages/article/article?i=' + i)">
				<b>{{ a.t }}</b><view class="muted">{{ a.s }}</view><text class="more">阅读全文 ›</text>
			</view>
		</block>
	</view>
</template>
<script>
import { state, courses, articles } from '@/store/index.js'
export default { data() { return { state, courses, articles, tabs: [{ k: 'animation', n: '动画课堂' }, { k: 'qa', n: '情景问答' }, { k: 'article', n: '科普文章' }] } }, methods: { go(url) { uni.navigateTo({ url }) } } }
</script>
<style scoped>
.seg { display: flex; gap: 12rpx; padding: 24rpx 28rpx 0; }
.seg text { flex: 1; text-align: center; padding: 16rpx; background: #FFF; border-radius: 999rpx; font-size: 24rpx; }
.seg text.on { background: var(--y); font-weight: 700; }
.course { display: flex; align-items: center; gap: 20rpx; }
.ci { font-size: 56rpx; }
.arrow { color: var(--muted); font-size: 36rpx; }
.ic { font-size: 80rpx; }
h2 { font-size: 32rpx; margin: 16rpx 0; }
.art .muted { margin: 10rpx 0; font-size: 24rpx; }
.more { color: var(--y2); font-size: 24rpx; }
</style>