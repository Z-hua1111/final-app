<template>
	<view class="page">
		<view class="card detail">
			<view class="ic">📦</view>
			<h2>{{ item.title || '加载中…' }}</h2>
			<view class="tag g">{{ item.status }}</view>
			<view class="muted">数量：{{ item.qty }}</view>
			<view class="muted">位置：{{ item.loc }}</view>
			<view class="muted">发布人：{{ item.who }}</view>
			<view class="muted">时间：{{ item.time }}</view>
			<view v-if="item.desc" class="muted">说明：{{ item.desc }}</view>
		</view>
		<view class="pad"><button class="btn y block" @click="contact">{{ item.status === '已对接' ? '已对接，无需重复提交' : '联系对接' }}</button></view>
	</view>
</template>
<script>
import { toast } from '@/store/index.js'
import { fetchSupplies, claimSupply } from '@/utils/api.js'
export default {
	data() {
		return { id: '', item: {} }
	},
	onLoad(options) {
		this.id = (options && options.id) || ''
		this.load()
	},
	methods: {
		async load() {
			try {
				const all = await fetchSupplies()
				this.item = all.find(s => s.id === this.id) || {}
				if (!this.item.title) toast('该物资不存在或已下架')
			} catch (e) {
				toast('加载失败：' + (e.message || '未知错误'))
			}
		},
		async contact() {
			if (!this.item.id) return
			if (this.item.status === '已对接') {
				toast('这条已经有人对接了')
				return
			}
			try {
				await claimSupply(this.item.id)
				this.item.status = '已对接'
				toast('已提交对接，物资状态更新为已对接')
			} catch (e) {
				toast('提交失败：' + (e.message || '未知错误'))
			}
		}
	}
}
</script>
<style scoped>
.detail { text-align: center; padding: 48rpx 28rpx; }
.ic { font-size: 100rpx; }
h2 { font-size: 36rpx; margin: 16rpx 0; }
.muted { margin-top: 14rpx; font-size: 25rpx; }
</style>
