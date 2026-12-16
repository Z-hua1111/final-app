<template>
	<view class="page">
		<view class="pad row"><text class="muted">{{ messages.length }} 条消息</text><view class="grow"></view><text class="more" @click="readAll">全部已读</text></view>
		<view v-for="m in messages" :key="m.id" class="menu-item msg" @click="read(m)">
			<text class="mi">{{ m.ic }}</text>
			<view class="grow"><view class="row"><b>{{ m.title }}</b><text v-if="!m.read" class="dot"></text></view><view class="muted">{{ m.desc }}</view><view class="muted">{{ m.time }} · {{ m.type }}</view></view>
		</view>
	</view>
</template>
<script>
import { messages, commitMessageRead } from '@/store/index.js'
export default {
	data() {
		return { messages }
	},
	methods: {
		// 在响应式对象上打已读，当前页小圆点立即消失；再持久化 + 同步首页红点
		read(m) { m.read = true; commitMessageRead() },
		readAll() { this.messages.forEach((m) => { m.read = true }); commitMessageRead() }
	}
}
</script>
<style scoped>
.more { color: var(--y2); font-size: 24rpx; }
.msg .muted { font-size: 22rpx; margin-top: 6rpx; }
.dot { width: 14rpx; height: 14rpx; border-radius: 50%; background: var(--red); }
</style>
