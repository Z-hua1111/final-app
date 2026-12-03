<template>
	<view class="page">
		<view class="seg"><text :class="{ on: kind === 'need' }" @click="kind = 'need'">发布求助</text><text :class="{ on: kind === 'donate' }" @click="kind = 'donate'">发布捐赠</text></view>
		<view class="card">
			<view class="form-label">物资名称</view><input v-model="form.title" class="ipt" placeholder="例如：猫粮 10kg" />
			<view class="form-label">数量</view><input v-model="form.qty" class="ipt" placeholder="例如：2 袋" />
			<view class="form-label">位置</view><input v-model="form.loc" class="ipt" placeholder="例如：滨江区 · 江南大道" />
			<view class="form-label">补充说明</view><textarea v-model="form.desc" placeholder="补充说明…" />
		</view>
		<view class="pad"><button class="btn y block" @click="submit">{{ submitting ? '发布中…' : '发布' }}</button></view>
	</view>
</template>
<script>
import { state, toast } from '@/store/index.js'
import { createSupply } from '@/utils/api.js'
export default {
	data() {
		return { kind: 'need', submitting: false, form: { title: '', qty: '', loc: '', desc: '' } }
	},
	methods: {
		async submit() {
			if (this.submitting) return
			if (!this.form.title.trim()) {
				toast('请填写物资名称')
				return
			}
			this.submitting = true
			try {
				await createSupply({
					kind: this.kind,
					title: this.form.title.trim(),
					qty: this.form.qty.trim(),
					loc: this.form.loc.trim(),
					intro: this.form.desc.trim(),
					urgent: 0,
					who: (state.user && state.user.nickname) ? state.user.nickname : '匿名用户',
					userId: (state.user && state.user.id) ? state.user.id : null
				})
				toast('发布成功')
				setTimeout(() => uni.navigateBack(), 600)
			} catch (e) {
				toast('发布失败：' + (e.message || '未知错误'))
			} finally {
				this.submitting = false
			}
		}
	}
}
</script>
<style scoped>
.seg { display: flex; gap: 12rpx; padding: 24rpx 28rpx 0; }
.seg text { flex: 1; text-align: center; padding: 16rpx; background: #FFF; border-radius: 999rpx; font-size: 24rpx; }
.seg text.on { background: var(--y); font-weight: 700; }
.ipt { height: 80rpx; background: #FFF; border: 1rpx solid var(--line); border-radius: 14rpx; padding: 0 20rpx; font-size: 26rpx; width: 100%; }
</style>
