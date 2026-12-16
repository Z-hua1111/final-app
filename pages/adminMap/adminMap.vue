<template>
	<view class="page admin-map">
		<view class="mapbox" @touchstart="onTouchStart" @touchmove.stop.prevent="onTouchMove" @touchend="onTouchEnd">
			<view class="map-world" :style="worldStyle">
				<view class="grid"></view>
				<view class="road mr1"></view>
				<view class="road mr2"></view>
				<view class="road mr3"></view>
				<view class="road mr4"></view>
				<view class="water"></view>

				<view
					v-for="p in filteredReports"
					:key="p.id"
					class="mpin"
					:class="{ pending: !p.animalId, filed: p.animalId, urgent: p.type === '紧急求助' }"
					:style="worldPos(p)"
					@tap="tapPoint(p)"
				>
					<text class="pin-emoji">{{ p.emoji }}</text>
					<view class="status-dot"></view>
				</view>
			</view>

			<view class="map-top">
				<view class="top-chip" @tap="resetMap"><text>📍</text>复位视图</view>
				<view v-if="current" class="top-selected">
					<b>{{ current.title }}</b>
					<text>{{ current.type }} · {{ current.contact || '匿名上报' }}</text>
				</view>
				<view class="top-chip" @tap="toggleFilter('all')">筛选 ▾</view>
			</view>

			<view class="zoom-panel">
				<text class="zoom-btn" @tap="zoomIn">＋</text>
				<text class="zoom-btn" @tap="zoomOut">－</text>
				<text class="zoom-btn" @tap="resetMap">↻</text>
			</view>
			<view class="map-hint">拖动平移 · 双指缩放</view>
		</view>

		<view v-if="current" class="point-card">
			<view class="row">
				<view class="avatar">{{ current.emoji }}</view>
				<view class="grow">
					<b>{{ current.title }}</b>
					<view class="muted">{{ current.type }} · {{ current.contact || '匿名上报' }} · {{ timeText(current.time) }}</view>
				</view>
				<text class="status-tag" :class="current.animalId ? 'filed' : 'pending'">{{ current.animalId ? '已关联' : '待建档' }}</text>
			</view>
			<view class="actions">
				<text v-if="!current.animalId" class="btn y" @tap="openPick(current)">关联已有档案</text>
				<text v-if="!current.animalId" class="btn ghost" @tap="goAudit">去建档处理</text>
				<text v-if="current.animalId" class="btn ghost" @tap="goAnimal(current)">查看档案</text>
				<text v-if="!current.animalId" class="btn ghost danger" @tap="reject(current)">驳回点位</text>
			</view>
		</view>

		<view class="drawer">
			<view class="handle">━━</view>
			<view class="sec-h">
				<h2>点位管理（{{ filteredReports.length }}）</h2>
				<text class="more">待处理优先</text>
			</view>

			<view class="toolbar">
				<view class="status-row">
					<text
						class="status-chip all"
						:class="{ on: statusFilter === 'all' }"
						@tap="toggleFilter('all')"
					>全部 {{ reports.length }}</text>
					<text
						class="status-chip pending"
						:class="{ on: statusFilter === 'pending' }"
						@tap="toggleFilter('pending')"
					>待建档 {{ pendingCount }}</text>
					<text
						class="status-chip filed"
						:class="{ on: statusFilter === 'filed' }"
						@tap="toggleFilter('filed')"
					>已关联 {{ filedCount }}</text>
					<text
						class="status-chip urgent"
						:class="{ on: statusFilter === 'urgent' }"
						@tap="toggleFilter('urgent')"
					>紧急 {{ urgentCount }}</text>
				</view>
			</view>

			<view v-if="filteredReports.length === 0" class="card muted">当前筛选下暂无点位。</view>
			<view v-for="p in filteredReports" :key="p.id" class="menu-item" @tap="selectPoint(p)">
				<text class="mi">{{ p.emoji }}</text>
				<view class="grow">
					<view class="pmtitle">{{ p.title }}</view>
					<view class="muted clip">{{ p.desc }}…</view>
				</view>
				<text class="status-mini" :class="p.animalId ? 'filed' : 'pending'">{{ p.animalId ? '已关联' : '待建档' }}</text>
				<text class="arrow">›</text>
			</view>
		</view>

		<view v-if="showPick" class="mask" @tap="showPick = false"></view>
		<view v-if="showPick" class="sheet">
			<view class="sheet-h">
				<b>选择已有动物档案</b>
				<text class="close" @tap="showPick = false">×</text>
			</view>
			<view v-if="animalsList.length === 0" class="card muted">还没有可关联的动物档案。</view>
			<view v-for="a in animalsList" :key="a.id" class="pick-row" @tap="pickAnimal(a)">
				<view class="avatar">{{ a.emoji }}</view>
				<view class="grow">
					<b>{{ a.name }}</b>
					<view class="muted">{{ a.type }} · {{ a.status }} · {{ a.loc }}</view>
				</view>
				<text class="arrow">›</text>
			</view>
		</view>
	</view>
</template>

<script>
import { toast } from '@/store/index.js'
import { fetchReportedPoints, fetchAnimals, bindPointAnimal, removePoint } from '@/utils/api.js'
import { relTime } from '@/utils/adapt.js'

export default {
	data() {
		return {
			reports: [],
			animalsList: [],
			current: null,
			showPick: false,
			statusFilter: 'all',
			worldRpx: 1800,
			scale: 1,
			offsetX: 0,
			offsetY: 0,
			viewW: 0,
			viewH: 0,
			lastX: 0,
			lastY: 0,
			suppressTap: false,
			pinchStartDistance: 0,
			pinchStartScale: 1
		}
	},
	computed: {
		pendingCount() { return this.reports.filter(p => !p.animalId).length },
		filedCount() { return this.reports.filter(p => p.animalId).length },
		urgentCount() { return this.reports.filter(p => p.type === '紧急求助').length },
		filteredReports() {
			return this.reports
				.filter(p => {
					if (this.statusFilter === 'pending') return !p.animalId
					if (this.statusFilter === 'filed') return !!p.animalId
					if (this.statusFilter === 'urgent') return p.type === '紧急求助'
					return true
				})
				.slice()
				.sort((a, b) => Number(!!b.animalId) - Number(!!a.animalId))
			},
			worldStyle() {
				return {
					width: this.worldRpx + 'rpx',
					height: this.worldRpx + 'rpx',
					transform: `translate(${this.offsetX}px, ${this.offsetY}px) scale(${this.scale})`,
					transformOrigin: 'center center'
				}
			}
		},
		onShow() { this.load() },
		onReady() { this.measureMap() },
		methods: {
			measureMap() {
				this.$nextTick(() => {
					const query = uni.createSelectorQuery().in(this)
					query.select('.mapbox').boundingClientRect()
					query.exec((res) => {
						const rect = res && res[0]
						if (!rect || !rect.width) return
						this.viewW = rect.width
						this.viewH = rect.height
					})
				})
			},
			resetMap() {
				this.scale = 1
				this.offsetX = 0
				this.offsetY = 0
			},
			zoomIn() { this.scale = Math.min(2.2, Number((this.scale + 0.2).toFixed(2))); this.clampOffset() },
			zoomOut() { this.scale = Math.max(0.8, Number((this.scale - 0.2).toFixed(2))); this.clampOffset() },
			clampOffset() {
				if (!this.viewW || !this.viewH) return
				const worldW = this.worldRpx * this.viewW / 750
				const worldH = this.worldRpx * this.viewW / 750
				const maxX = Math.max(0, (worldW * this.scale - this.viewW) / 2)
				const maxY = Math.max(0, (worldH * this.scale - this.viewH) / 2)
				this.offsetX = Math.min(maxX, Math.max(-maxX, this.offsetX))
				this.offsetY = Math.min(maxY, Math.max(-maxY, this.offsetY))
			},
			tapPoint(p) {
				if (this.suppressTap) return
				this.selectPoint(p)
			},
			touchDistance(e) {
				const a = e.touches[0]
				const b = e.touches[1]
				return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
			},
			onTouchStart(e) {
				this.suppressTap = false
				if (e.touches.length === 2) {
					this.pinchStartDistance = this.touchDistance(e)
					this.pinchStartScale = this.scale
					return
				}
				const t = e.touches[0]
				this.lastX = t.clientX
				this.lastY = t.clientY
			},
			onTouchMove(e) {
				if (e.touches.length === 2) {
					const distance = this.touchDistance(e)
					if (this.pinchStartDistance) {
						this.scale = Math.min(2.2, Math.max(0.8, this.pinchStartScale * distance / this.pinchStartDistance))
						this.clampOffset()
					}
					return
				}
				const t = e.touches[0]
				const dx = t.clientX - this.lastX
				const dy = t.clientY - this.lastY
				if (Math.abs(dx) + Math.abs(dy) > 4) this.suppressTap = true
				this.offsetX += dx
				this.offsetY += dy
				this.lastX = t.clientX
				this.lastY = t.clientY
				this.clampOffset()
			},
			onTouchEnd() {
				this.pinchStartDistance = 0
			},
			async load() {
			try {
				const [reports, animals] = await Promise.all([fetchReportedPoints(), fetchAnimals()])
				this.reports = reports || []
				this.animalsList = animals || []
				if (this.current) {
					this.current = this.reports.find(p => p.id === this.current.id) || null
				}
			} catch (e) {
				console.warn('[管理地图] 读取点位失败：', e.message)
				toast('读取点位失败，检查后端是否启动')
			}
		},
		selectPoint(p) { this.current = p },
		worldPos(p) {
			const x = Math.max(0, Math.min(100, Number(p.x == null ? 50 : p.x)))
			const y = Math.max(0, Math.min(100, Number(p.y == null ? 50 : p.y)))
			return { left: (18 + x * 0.64) + '%', top: (18 + y * 0.64) + '%' }
		},
		toggleFilter(key) {
			this.statusFilter = this.statusFilter === key ? 'all' : key
		},
		openPick(p) {
			this.current = p
			this.showPick = true
		},
		async pickAnimal(a) {
			if (!this.current) return
			try {
				await bindPointAnimal(this.current.rawId, a.id)
				this.showPick = false
				toast('已关联到「' + a.name + '」')
				await this.load()
			} catch (e) {
				toast('关联失败：' + (e.message || '未知错误'))
			}
		},
		reject(p) {
			uni.showModal({
				title: '驳回这条上报？',
				content: '点位会从地图上删掉，不可恢复。',
				confirmText: '驳回',
				success: async (r) => {
					if (!r.confirm) return
					try {
						await removePoint(p.rawId)
						toast('已驳回')
						this.current = null
						await this.load()
					} catch (e) {
						toast('驳回失败：' + (e.message || '未知错误'))
					}
				}
			})
		},
		goAnimal(p) {
			if (p.animal) uni.navigateTo({ url: '/pages/animal/animal?id=' + p.animal })
		},
		goAudit() {
			uni.navigateTo({ url: '/pages/admin/admin?tab=audit' })
		},
		timeText(t) { return relTime(t) }
	}
}
</script>

<style scoped>
.admin-map { min-height: 100vh; background: #FAF8F3; }
.mapbox { position: relative; height: 680rpx; overflow: hidden; background: #EFEADF; }
.map-world { position: relative; background: #EFEADF; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(#E4DCCB 1rpx, transparent 1rpx), linear-gradient(90deg,#E4DCCB 1rpx, transparent 1rpx); background-size: 80rpx 80rpx; }
.road { position: absolute; background: #FFFDF8; border: 1rpx solid #E7DFCE; }
.mr1 { left: -10%; top: 30%; width: 120%; height: 46rpx; transform: rotate(-8deg); }
.mr2 { left: 20%; top: -10%; width: 46rpx; height: 120%; transform: rotate(10deg); }
.mr3 { left: -10%; top: 72%; width: 120%; height: 34rpx; transform: rotate(4deg); }
.mr4 { left: 38%; top: -10%; width: 34rpx; height: 120%; transform: rotate(-18deg); }
.water { position: absolute; right: 120rpx; bottom: 160rpx; width: 360rpx; height: 260rpx; background: #D9E9F2; border-radius: 50%; transform: rotate(-20deg); }

.map-top { position: absolute; left: 24rpx; right: 24rpx; top: 24rpx; z-index: 10; }
.top-chip { position: absolute; top: 0; background: rgba(255,255,255,.94); border-radius: 999rpx; padding: 14rpx 26rpx; font-size: 25rpx; color: #5A4A30; box-shadow: 0 6rpx 16rpx rgba(74,58,30,.12); white-space: nowrap; }
.top-chip:first-child { left: 0; }
.top-chip:last-child { right: 0; }
.top-selected { position: absolute; left: 50%; top: 0; transform: translateX(-50%); background: rgba(255,255,255,.94); border-radius: 18rpx; padding: 12rpx 22rpx; box-shadow: 0 6rpx 16rpx rgba(74,58,30,.12); text-align: center; max-width: 360rpx; }
.top-selected b { display: block; font-size: 24rpx; color: #3B2A12; }
.top-selected text { display: block; font-size: 20rpx; color: #958B79; margin-top: 4rpx; }

.zoom-panel { position: absolute; right: 28rpx; top: 132rpx; background: #FFF; border-radius: 24rpx; overflow: hidden; box-shadow: 0 8rpx 24rpx rgba(74,58,30,.16); z-index: 10; }
.zoom-btn { display: block; width: 84rpx; height: 84rpx; line-height: 84rpx; text-align: center; font-size: 38rpx; color: #5A4A30; border-bottom: 1rpx solid #F0E9DC; }
.zoom-btn:last-child { border-bottom: none; }
.map-hint { position: absolute; bottom: 36rpx; left: 50%; transform: translateX(-50%); z-index: 5; background: rgba(255,255,255,.92); color: #7A7266; font-size: 23rpx; padding: 12rpx 22rpx; border-radius: 999rpx; pointer-events: none; white-space: nowrap; }

.toolbar { padding: 0 28rpx 14rpx; }
.status-row { display: flex; flex-wrap: wrap; gap: 12rpx; }
.status-chip { padding: 10rpx 20rpx; border-radius: 999rpx; background: #FDFBF6; border: 1rpx solid #EFE8DA; color: #7A7266; font-size: 22rpx; }
.status-chip.on { font-weight: 700; }
.status-chip.all.on { background: #FFC531; border-color: #FFB300; color: #4A3A12; }
.status-chip.pending { color: #B84A38; background: #FCEBE8; }
.status-chip.pending.on { border-color: #E8604C; }
.status-chip.filed { color: #2F7D55; background: #E8F6EE; }
.status-chip.filed.on { border-color: #3FA269; }
.status-chip.urgent { color: #B86B16; background: #FFF1DF; }
.status-chip.urgent.on { border-color: #D9821E; }

.mpin { position: absolute; transform: translate(-50%,-50%); z-index: 4; text-align: center; }
.pin-emoji { font-size: 56rpx; filter: drop-shadow(0 4rpx 6rpx rgba(0,0,0,.18)); }
.status-dot { position: absolute; right: 4rpx; top: 2rpx; width: 20rpx; height: 20rpx; border-radius: 50%; background: #3FA269; border: 3rpx solid #FFF; }
.mpin.pending .status-dot { background: #E8604C; }
.mpin.urgent .pin-emoji { animation: urgentPulse 1.8s ease-out infinite; }
@keyframes urgentPulse { 0% { transform: scale(1); } 50% { transform: scale(1.12); } 100% { transform: scale(1); } }

.point-card { margin: 18rpx 28rpx 0; background: #FFF; border: 1rpx solid #EFE8DA; border-radius: 20rpx; padding: 20rpx; box-shadow: 0 4rpx 16rpx rgba(120,90,20,.07); }
.row { display: flex; align-items: center; gap: 16rpx; }
.grow { flex: 1; min-width: 0; }
.avatar { width: 64rpx; height: 64rpx; border-radius: 20rpx; background: #FFF6DF; display: flex; align-items: center; justify-content: center; font-size: 30rpx; flex: 0 0 auto; }
.muted { font-size: 22rpx; color: #958B79; margin-top: 6rpx; }
.status-tag { flex: 0 0 auto; font-size: 22rpx; border-radius: 999rpx; padding: 8rpx 18rpx; }
.status-tag.pending { background: #FCEBE8; color: #B84A38; }
.status-tag.filed { background: #E8F6EE; color: #2F7D55; }
.actions { display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 18rpx; justify-content: flex-end; }
.btn { font-size: 24rpx; padding: 12rpx 22rpx; border-radius: 12rpx; text-align: center; }
.btn.y { background: #FFC531; color: #5A3D00; font-weight: 700; }
.btn.ghost { background: #FFF; color: #8A7B5C; border: 1rpx solid #FFE2A0; }
.btn.danger { color: #B84A38; border-color: #F3C6BE; }

.drawer { background: #FFF; border-radius: 28rpx 28rpx 0 0; margin-top: 18rpx; padding-top: 8rpx; min-height: 420rpx; }
.handle { text-align: center; color: #D8D0C0; letter-spacing: 4rpx; font-size: 22rpx; padding: 10rpx; }
.sec-h { display: flex; align-items: center; justify-content: space-between; margin: 0 28rpx 10rpx; }
.sec-h h2 { font-size: 26rpx; margin: 0; }
.more { font-size: 22rpx; color: #958B79; }
.menu-item { display: flex; align-items: center; gap: 16rpx; margin: 0 28rpx; padding: 18rpx 0; border-bottom: 1rpx solid #F4EEE2; }
.menu-item:last-child { border-bottom: none; }
.mi { font-size: 34rpx; }
.pmtitle { font-size: 26rpx; font-weight: 700; }
.clip { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.status-mini { flex: 0 0 auto; font-size: 22rpx; }
.status-mini.pending { color: #B84A38; }
.status-mini.filed { color: #2F7D55; }
.arrow { color: #C9C0AF; font-size: 30rpx; }
.card { background: #fff; border: 1rpx solid #EFE8DA; border-radius: 18rpx; margin: 14rpx 28rpx; padding: 20rpx; }
.muted { color: #958B79; }

.mask { position: fixed; inset: 0; background: rgba(51,46,38,.42); z-index: 20; }
.sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; background: #FFF; border-radius: 28rpx 28rpx 0 0; padding: 26rpx 28rpx 36rpx; max-height: 82vh; overflow-y: auto; }
.sheet-h { display: flex; align-items: center; justify-content: space-between; font-size: 30rpx; }
.close { font-size: 40rpx; color: #B9AF9B; line-height: 1; padding: 0 8rpx; }
.pick-row { display: flex; align-items: center; gap: 16rpx; padding: 18rpx 0; border-bottom: 1rpx solid #F4EEE2; }
.pick-row:last-child { border-bottom: none; }
</style>
