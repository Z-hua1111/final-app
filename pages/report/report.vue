<template>
	<view class="page">
		<view class="card">
			<view class="form-label">① 现场照片（最多 6 张）</view>
			<view class="img-grid">
				<view v-for="i in imgs" :key="i" class="img-cell">{{ i === 1 ? '🐱' : '🐾' }}</view>
				<view v-if="imgs < 6" class="img-add" @click="imgs++">＋<small>添加</small></view>
			</view>

			<view class="form-label">{{ mode === 'pin' ? '地图中心坐标已带入' : '自动定位' }}</view>
			<view class="loc-box" :class="{ pin: mode === 'pin' }" @click="relocate">
				<image class="loc-ic-img" :src="mode === 'pin' ? '/static/icons/target.svg' : '/static/icons/pin.svg'" mode="aspectFit"></image>
				<view class="grow">
					<view class="loc-t">{{ locTitle }}</view>
					<view class="muted">{{ locText }}</view>
				</view>
				<text class="tag b">{{ mode === 'pin' ? '定点' : (state.locState === 'ok' ? '自动' : '待定位') }}</text>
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

		<view class="pad">
			<button class="btn y block" :disabled="submitting" @click="submit">{{ submitting ? '提交中…' : '提交上报' }}</button>
		</view>
	</view>
</template>

<script>
import { state, toast, locateMe } from '@/store/index.js'
import { createPoint } from '@/utils/api.js'
import { toMapPercent } from '@/utils/location.js'
export default {
	data() {
		return {
			state, toast, mode: 'full', imgs: 1, submitting: false,
			form: { type: '猫', health: '受伤', level: '紧急', desc: '' }
		}
	},
	computed: {
		locTitle() { return this.mode === 'pin' ? '地图中心坐标' : '当前位置' },
		// 只显示到区县，不铺经纬度和精度
		locText() {
			return this.state.city || '桂林市七星区'
		}
	},
	onLoad(options) {
		if (options.mode) this.mode = options.mode
		if (this.state.locState !== 'ok') this.relocate(false)
	},
	methods: {
		async relocate(showTip = true) {
			try {
				const r = await locateMe(true)
				if (showTip) toast('已重新定位：' + r.label)
			} catch (e) {
				if (showTip) toast(e.message || '定位失败')
			}
		},
		async submit() {
			if (this.submitting) return
			if (!this.form.desc.trim()) {
				toast('提交失败：请填写现场描述')
				return
			}
			this.submitting = true
			// 速报默认按最高紧急等级处理
			const urgent = this.mode === 'quick' || this.form.level === '紧急'
			// 真实经纬度 → 地图百分比，没定位就落在桂林城区中间
			const pos = this.state.lat
				? toMapPercent(this.state.lat, this.state.lng)
				: { x: 50, y: 50 }
			try {
				await createPoint({
					x: pos.x,
					y: pos.y,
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
.loc-ic-img { width: 40rpx; height: 40rpx; flex: 0 0 auto; }
.loc-t { font-size: 24rpx; font-weight: 700; }
</style>
