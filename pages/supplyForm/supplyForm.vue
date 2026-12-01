<template>
	<view class="page">
		<view class="seg"><text :class="{ on: kind === 'need' }" @click="kind = 'need'">发布求助</text><text :class="{ on: kind === 'donate' }" @click="kind = 'donate'">发布捐赠</text></view>
		<view class="card">
			<view class="form-label">物资名称</view><input v-model="form.title" class="ipt" placeholder="例如：猫粮 10kg" />
			<view class="form-label">数量</view><input v-model="form.qty" class="ipt" placeholder="例如：2 袋" />
			<view class="form-label">位置</view><input v-model="form.loc" class="ipt" placeholder="例如：滨江区 · 江南大道" />
			<view class="form-label">补充说明</view><textarea v-model="form.desc" placeholder="补充说明…" />
		</view>
		<view class="pad"><button class="btn y block" @click="submit">发布</button></view>
	</view>
</template>
<script>
import { toast } from '@/store/index.js'
export default { data() { return { kind: 'need', form: { title: '', qty: '', loc: '', desc: '' } } }, methods: { submit() { toast('发布成功（演示）'); uni.navigateBack() } } }
</script>
<style scoped>
.seg { display: flex; gap: 12rpx; padding: 24rpx 28rpx 0; }
.seg text { flex: 1; text-align: center; padding: 16rpx; background: #FFF; border-radius: 999rpx; font-size: 24rpx; }
.seg text.on { background: var(--y); font-weight: 700; }
.ipt { height: 80rpx; background: #FFF; border: 1rpx solid var(--line); border-radius: 14rpx; padding: 0 20rpx; font-size: 26rpx; width: 100%; }
</style>