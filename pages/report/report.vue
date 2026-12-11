<template>
	<view class="page">
		<view class="pad"><text class="tag y">{{ mode }} 上报</text> <text class="muted">{{ tips[mode] }}</text></view>

		<view class="card">
			<view class="form-label">① 现场照片（最多 6 张）</view>
			<view class="img-grid">
				<view v-for="(photo, index) in photos" :key="index" class="img-cell photo-cell" @click="previewPhoto(index)">
					<image class="photo-img" :src="photo" mode="aspectFill"></image>
					<view class="photo-del" @click.stop="removePhoto(index)">×</view>
				</view>
				<view v-if="photos.length < 6" class="img-add" @click="choosePhotos">＋<small>添加</small></view>
			</view>

			<view class="form-label">{{ mode === 'pin' ? '地图中心坐标已带入' : '自动定位' }}</view>
			<view class="loc-box" :class="{ pin: mode === 'pin' }" @click="relocate">
				<image class="loc-ic-img" :src="mode === 'pin' ? '/static/icons/target.svg' : '/static/icons/pin.svg'" mode="aspectFit"></image>
				<view class="grow">
					<view class="loc-t">{{ locTitle }}</view>
					<view v-if="locText" class="muted">{{ locText }}</view>
					<view v-else-if="state.locState === 'locating'" class="muted">正在获取定位…</view>
					<view v-else class="muted">{{ state.locMsg || '未获取到定位' }}，点击重试</view>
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

		<view v-if="mode === 'quick'" class="pad"><view class="notice"><text class="tag y">提示</text><text class="grow">速报自动标记为高紧急等级，提交后志愿者优先接单</text></view></view>

		<view class="pad">
			<button class="btn y block" :disabled="submitting" @click="submit">{{ submitting ? '提交中…' : '提交上报' }}</button>
			<view class="muted center" style="margin-top:16rpx">提交后地图同步显示点位，附近志愿者接单</view>
		</view>
	</view>
</template>

<script>
import { state, toast, locateMe } from '@/store/index.js'
import { createPoint } from '@/utils/api.js'
import { toMapPercent } from '@/utils/location.js'
import { BASE_URL } from '@/utils/config.js'

const DRAFT_KEY = 'report_photo_draft'

export default {
	data() {
		return {
			state, toast, mode: 'full', photos: [], submitting: false,
			tips: { quick: '仅 3 个字段，快速上报高紧急等级求助', full: '完整填写，适合志愿者记录详细情况', pin: '自动带入地图中心坐标，定位更精准' },
			form: { type: '猫', health: '受伤', level: '紧急', desc: '' }
		}
	},
	computed: {
		locTitle() { return this.mode === 'pin' ? '地图中心坐标' : '当前位置' },
		locText() {
			if (!this.state.lat) return ''
			const label = this.state.city || '桂林市'
			const coord = this.state.lng.toFixed(4) + ', ' + this.state.lat.toFixed(4)
			const acc = this.state.locAccuracy ? ' ±' + Math.round(this.state.locAccuracy) + 'm' : ''
			return label + ' · ' + coord + acc
		}
	},
	onLoad(options) {
		this.restoreDraft()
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
		choosePhotos() {
			const remain = 6 - this.photos.length
			if (remain <= 0) {
				toast('最多上传 6 张现场照片')
				return
			}
			uni.chooseImage({
				count: remain,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					const paths = res.tempFilePaths || []
					this.photos = this.photos.concat(paths).slice(0, 6)
					this.saveDraft()
				},
				fail: (err) => {
					if (err && err.errMsg && !err.errMsg.includes('cancel')) toast('图片选择失败')
				}
			})
		},
		previewPhoto(index) {
			if (!this.photos.length) return
			uni.previewImage({ urls: this.photos, current: this.photos[index], indicator: false })
		},
		removePhoto(index) {
			uni.showModal({
				title: '删除照片',
				content: '确定删除这张现场照片吗？',
				success: (res) => {
					if (res.confirm) {
						this.photos.splice(index, 1)
						this.saveDraft()
					}
				}
			})
		},
		saveDraft() {
			try { uni.setStorageSync(DRAFT_KEY, this.photos) } catch (e) { }
		},
		restoreDraft() {
			try { this.photos = uni.getStorageSync(DRAFT_KEY) || [] } catch (e) { this.photos = [] }
		},
		clearDraft() {
			this.photos = []
			try { uni.removeStorageSync(DRAFT_KEY) } catch (e) { }
		},
		uploadPhotos() {
			if (!this.photos.length) return Promise.resolve([])
			return Promise.all(this.photos.map((filePath) => new Promise((resolve, reject) => {
				if (/^https?:\/\//.test(filePath) || filePath.startsWith('/uploads/')) {
					resolve(filePath)
					return
				}
				uni.uploadFile({
					url: BASE_URL + '/api/upload',
					filePath,
					name: 'file',
					success: (res) => {
						try {
							const body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
							if (body && body.code === 0 && body.data && body.data.url) {
								resolve(body.data.url)
							} else {
								reject(new Error((body && body.msg) || '照片上传失败'))
							}
						} catch (parseError) {
							reject(new Error('照片返回数据解析失败'))
						}
					},
					fail: (err) => reject(new Error((err && err.errMsg) || '照片上传失败'))
				})
			})))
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
				const photoUrls = await this.uploadPhotos()
				await createPoint({
					x: pos.x,
					y: pos.y,
					emoji: urgent ? '🚨' : '🥣',
					color: urgent ? '#E8604C' : '#F59331',
					type: urgent ? '紧急求助' : '固定投喂点',
					title: this.form.type + ' · ' + (urgent ? '紧急求助' : '待观察'),
					intro: this.form.desc.trim() || (this.form.type + '，状态' + this.form.health + '，等级' + this.form.level),
					contact: (state.user && state.user.nickname) ? state.user.nickname : '匿名上报',
					photos: photoUrls.join(','),
					// 记到人头下，我的上报才能查出来
					userId: (state.user && state.user.id) ? state.user.id : null
				})
				this.clearDraft()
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
.photo-cell { position: relative; overflow: hidden; padding: 0; }
.photo-img { width: 100%; height: 100%; }
.photo-del { position: absolute; top: 4rpx; right: 4rpx; width: 36rpx; height: 36rpx; border-radius: 50%; background: rgba(0, 0, 0, 0.55); color: #fff; font-size: 24rpx; line-height: 36rpx; text-align: center; }
.img-add { border: 2rpx dashed var(--y-line); color: var(--y2); font-size: 48rpx; background: var(--y-soft); }
.img-add small { font-size: 20rpx; }
.loc-box { display: flex; align-items: center; gap: 16rpx; background: var(--y-soft); border: 1rpx solid var(--y-line); border-radius: 14rpx; padding: 20rpx; }
.loc-box.pin { background: #EAF2FC; border-color: #CFE0F5; }
.loc-ic { font-size: 36rpx; }
.loc-ic-img { width: 40rpx; height: 40rpx; flex: 0 0 auto; }
.loc-t { font-size: 24rpx; font-weight: 700; }
.notice { display: flex; align-items: center; gap: 12rpx; background: var(--y-soft); border-radius: 14rpx; padding: 18rpx; font-size: 24rpx; color: #8A6A12; }
</style>
