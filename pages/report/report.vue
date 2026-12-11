<template>
	<view class="page">
		<view class="pad"><text class="tag y">{{ mode }} 上报</text> <text class="muted">{{ tips[mode] }}</text></view>

		<view class="card">
			<view class="form-label">① 现场照片（最多 6 张）</view>
			<view class="img-grid">
				<view v-for="i in imgs" :key="i" class="img-cell">{{ i === 1 ? '🐱' : '🐾' }}</view>
				<view v-if="imgs < 6" class="img-add" @click="imgs++">＋<small>添加</small></view>
			</view>

			<view class="form-label">{{ mode === 'pin' ? '地图中心坐标已带入' : '自动定位' }}</view>
			<view class="loc-box" :class="{ pin: mode === 'pin' }">
				<text class="loc-ic">{{ mode === 'pin' ? '🎯' : '📍' }}</text>
				<view class="grow">
					<view class="loc-t">{{ mode === 'pin' ? '地图中心坐标' : '已获取位置' }}</view>
					<view class="muted">{{ mode === 'pin' ? '经度 120.210 · 纬度 30.208（模拟）' : '杭州市滨江区 · 文一路 128 号' }}</view>
				</view>
				<text class="tag b">{{ mode === 'pin' ? '定点' : '自动' }}</text>
			</view>

			<block v-if="mode !== 'quick'">
				<view class="form-label">动物类型</view>
				<view class="chips">
					<text v-for="v in ['猫','狗','其他']" :key="v" class="chip" :class="{ on: form.type === v }" @click="form.type = v">{{ v }}</text>
				</view>
				<view class="form-label">健康状态</view>
				<view class="chips">
					<text v-for="v in ['受伤','健康','孕宠','虚弱']" :key="v" class="chip" :class="{ on: form.health === v }" @click="form.health = v">{{ v }}</text>
				</view>
				<view class="form-label">紧急等级</view>
				<view class="chips">
					<text v-for="v in ['紧急','一般','低']" :key="v" class="chip" :class="{ on: form.level === v }" @click="form.level = v">{{ v }}</text>
				</view>
			</block>

			<view class="form-label">{{ mode === 'quick' ? '③ 一句话伤情' : '备注描述' }}</view>
			<textarea v-model="form.desc" placeholder="例如：后腿受伤，行动困难" />
		</view>

		<view v-if="mode === 'quick'" class="pad"><view class="notice"><text class="tag y">提示</text><text class="grow">速报自动标记为高紧急等级，提交后志愿者优先接单</text></view></view>

		<view class="pad">
			<button class="btn y block" :disabled="submitting" @click="submit">{{ submitting ? '提交中…' : '提交上报' }}</button>
			<view class="muted center" style="margin-top:16rpx">提交后地图同步显示点位，附近志愿者接单</view>
		</view>
	</view>
</template>

<script>
import { state, toast } from '@/store/index.js'
import { createPoint } from '@/utils/api.js'
export default {
	data() {
		return {
			state, toast, mode: 'full', imgs: 1, submitting: false,
			tips: { quick: '仅 3 个字段，快速上报高紧急等级求助', full: '完整填写，适合志愿者记录详细情况', pin: '自动带入地图中心坐标，定位更精准' },
			form: { type: '猫', health: '受伤', level: '紧急', desc: '' }
		}
	},
	onLoad(options) {
		if (options.mode) this.mode = options.mode
	},
	methods: {
		async submit() {
			if (this.submitting) return
			if (!this.form.desc.trim()) {
				toast('提交失败：请填写现场描述')
				return
			}
			this.submitting = true
			// 速报默认按最高紧急等级处理
			const urgent = this.mode === 'quick' || this.form.level === '紧急'
			try {
				await createPoint({
					// 假地图用百分比坐标，先随机落点，接真实地图后换成经纬度
					x: 12 + Math.floor(Math.random() * 76),
					y: 16 + Math.floor(Math.random() * 62),
					emoji: urgent ? '🚨' : '🥣',
					color: urgent ? '#E8604C' : '#F59331',
					type: urgent ? '紧急求助' : '固定投喂点',
					title: this.form.type + ' · ' + (urgent ? '紧急求助' : '待观察'),
					intro: this.form.desc.trim() || (this.form.type + '，状态' + this.form.health + '，等级' + this.form.level),
					contact: (state.user && state.user.nickname) ? state.user.nickname : '匿名上报',
					// 记到人头下，我的上报才能查出来
					userId: (state.user && state.user.id) ? state.user.id : null
				})
				toast('上报已提交，正在打开地图')
				setTimeout(() => uni.switchTab({ url: '/pages/map/map' }), 800)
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
.img-grid { display: flex; gap: 12rpx; flex-wrap: wrap; }
.img-cell, .img-add { width: 150rpx; height: 150rpx; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; flex-direction: column; }
.img-cell { background: #F3EADA; font-size: 64rpx; }
.img-add { border: 2rpx dashed var(--y-line); color: var(--y2); font-size: 48rpx; background: var(--y-soft); }
.img-add small { font-size: 20rpx; }
.loc-box { display: flex; align-items: center; gap: 16rpx; background: var(--y-soft); border: 1rpx solid var(--y-line); border-radius: 14rpx; padding: 20rpx; }
.loc-box.pin { background: #EAF2FC; border-color: #CFE0F5; }
.loc-ic { font-size: 36rpx; }
.loc-t { font-size: 24rpx; font-weight: 700; }
.notice { display: flex; align-items: center; gap: 12rpx; background: var(--y-soft); border-radius: 14rpx; padding: 18rpx; font-size: 24rpx; color: #8A6A12; }
</style>
