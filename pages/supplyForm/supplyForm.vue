<template>
	<view class="page">
		<view class="seg"><text :class="{ on: kind === 'need' }" @click="kind = 'need'">发布求助</text><text :class="{ on: kind === 'donate' }" @click="kind = 'donate'">发布捐赠</text></view>
		<view class="card">
			<view class="form-label">物资名称</view><input v-model="form.title" class="ipt" placeholder="例如：猫粮 10kg" />
			<view class="form-label">数量</view><input v-model="form.qty" class="ipt" placeholder="例如：2 袋" />
			<view class="form-label">位置</view>
			<view class="loc-row">
				<input v-model="form.loc" class="ipt grow" placeholder="例如：七星区 · 七星路社区" />
				<text class="loc-btn" @click="useLocation">{{ locBusy ? '定位中…' : '用当前' }}</text>
			</view>
			<view class="form-label">补充说明</view><textarea v-model="form.desc" placeholder="补充说明…" />
		</view>
		<view class="pad"><button class="btn y block" @click="submit">{{ submitting ? '发布中…' : '发布' }}</button></view>
	</view>
</template>
<script>
import { state, toast, locateMe } from '@/store/index.js'
import { createSupply } from '@/utils/api.js'
export default {
	data() {
		return { state, kind: 'need', submitting: false, locBusy: false, form: { title: '', qty: '', loc: '', desc: '' } }
	},
	onLoad() {
		// 进页面就把当前位置填进「位置」，用户不用手打
		if (!this.form.loc && this.state.city && this.state.locState === 'ok') this.form.loc = this.state.city
		else if (!this.form.loc) this.useLocation(false)
	},
	methods: {
		async useLocation(showTip = true) {
			if (this.locBusy) return
			this.locBusy = true
			try {
				const r = await locateMe(true)
				this.form.loc = r.label
				if (showTip) toast('已填入当前位置')
			} catch (e) {
				if (showTip) toast(e.message || '定位失败')
			} finally {
				this.locBusy = false
			}
		},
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
.loc-row { display: flex; align-items: center; gap: 12rpx; }
.loc-row .ipt { flex: 1; width: auto; }
.loc-btn { flex: 0 0 auto; padding: 0 26rpx; height: 80rpx; line-height: 78rpx; border-radius: 14rpx; background: var(--y-soft); border: 1rpx solid var(--y-line); color: #8A6A12; font-size: 24rpx; }
</style>
