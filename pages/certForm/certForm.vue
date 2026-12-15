<template>
	<view class="page">
		<view class="card">
			<view class="form-label">真实姓名</view><input v-model="form.name" class="ipt" placeholder="请输入姓名" />
			<view class="form-label">手机号</view><input v-model="form.phone" class="ipt" placeholder="请输入手机号" />
			<view class="form-label">证明材料</view><view class="upload" @click="upload">＋ 上传证明材料</view>
			<view class="form-label">说明</view><textarea v-model="form.desc" placeholder="简要说明你的救助经历或机构情况" />
		</view>
		<view class="pad">
			<button class="btn y block" @click="submit">提交认证</button>
			<button v-if="state.auth === 'pending'" class="btn ghost block" style="margin-top:16rpx" @click="mockCert">模拟审核通过（演示）</button>
		</view>
	</view>
</template>
<script>
import { state, toast } from '@/store/index.js'
export default { data() { return { type: 'volunteer', form: { name: '', phone: '', desc: '' } } }, onLoad(o) { this.type = o.type || 'volunteer' }, methods: {
	upload() { toast('选择图片（演示）') },
	submit() {
		state.auth = 'pending'
		state.role = this.type === 'org' ? 'org' : 'volunteer'
		uni.setStorageSync('xq_auth', 'pending')
		uni.setStorageSync('xq_role', state.role)
		toast('认证已提交，等待审核')
		setTimeout(() => uni.navigateBack(), 800)
	},
	mockCert() {
		state.auth = 'done'
		uni.setStorageSync('xq_auth', 'done')
		uni.setStorageSync('xq_role', state.role)
		toast('认证通过，专属功能已解锁')
		setTimeout(() => uni.navigateBack(), 800)
	}
} }
</script>
<style scoped>
.ipt { height: 80rpx; background: #FFF; border: 1rpx solid var(--line); border-radius: 14rpx; padding: 0 20rpx; font-size: 26rpx; width: 100%; }
.upload { height: 180rpx; border: 2rpx dashed var(--y-line); border-radius: 14rpx; background: var(--y-soft); color: var(--y2); display: flex; align-items: center; justify-content: center; font-size: 26rpx; }
</style>