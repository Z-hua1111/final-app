<template>
	<view class="page map-page">
		<view class="mapbox">
			<view class="grid"></view>
			<view class="road mr1"></view>
			<view class="road mr2"></view>
			<view class="road mr3"></view>
			<view class="water"></view>
			<view class="filter-bar">
				<text class="fb addr" @click="relocate">
					<image class="fb-pin" src="/static/icons/pin.svg" mode="aspectFit"></image>{{ addrText }}
				</text>
				<view class="fb-right">
					<text class="fb" :class="{ on: state.mapFilters.length }" @click="toggleFilter">筛选 ▾ {{ state.mapFilters.length ? '(' + state.mapFilters.length + ')' : '' }}</text>
				</view>
			</view>
			<view v-if="filterOpen" class="fp-mask" @click="closeFilter"></view>
			<view v-if="filterOpen" class="filter-pop">
				<view class="fp-head">
					<text class="fp-title">按点位类型筛选</text>
					<text class="fp-clear" @click="clearDraft">清空</text>
				</view>
				<view class="fp-chips">
					<view v-for="t in types" :key="t" class="fchip" :class="{ on: draftFilters.includes(t) }" @click="toggleType(t)">
						{{ t }}
					</view>
				</view>
				<view class="fp-done" :class="{ on: draftFilters.length }" @click="applyFilters">
					{{ draftFilters.length ? '完成筛选（' + draftFilters.length + '）' : '全部显示' }}
				</view>
			</view>
			<view v-if="myPos" class="me" :style="{ left: myPos.x + '%', top: myPos.y + '%' }">
				<view class="me-ring"></view>
				<view class="me-dot"></view>
			</view>
			<view v-for="p in shownPoints" :key="p.id" class="mpin" :style="{ left: p.x + '%', top: p.y + '%' }" @click="state.selectedPoint = p.id">
				<view v-if="state.selectedPoint === p.id" class="bubble"><b>{{ p.title }}</b><br>{{ p.type }} · {{ p.contact }}</view>
				<text class="pin-emoji">{{ p.emoji }}</text>
			</view>
			<view class="pin-report" @click="go('/pages/report/report?mode=pin')">＋</view>
		</view>

		<view class="drawer">
			<view class="handle">━━</view>
			<view class="sec-h"><h2>附近点位（{{ shownPoints.length }}）</h2><text class="more">{{ state.lat ? '按距离排序' : '未定位' }}</text></view>
			<view v-for="p in shownPoints" :key="p.id" class="menu-item" @click="openPoint(p)">
				<text class="mi">{{ p.emoji }}</text>
				<view class="grow">
					<view class="pmtitle">{{ p.title }}</view>
					<view class="muted clip">{{ p.desc }}…</view>
				</view>
				<text v-if="p.km != null" class="pkm">{{ p.km.toFixed(1) }} km</text>
				<text class="arrow">›</text>
			</view>
			<view style="height:140rpx"></view>
		</view>
	</view>
</template>

<script>
import { state, points, locateMe, toast } from '@/store/index.js'
import { fetchPoints } from '@/utils/api.js'
import { toMapPercent, percentDistanceKm } from '@/utils/location.js'
export default {
	data() {
		return { state, points: points.slice(), types: ['紧急求助', '固定投喂点', '救助站', 'TNR 待抓捕', '待领养'], filterOpen: false, draftFilters: [] }
	},
	computed: {
		myPos() {
			if (!this.state.lat) return null
			return toMapPercent(this.state.lat, this.state.lng)
		},
		addrText() {
			if (this.state.locState === 'locating') return '定位中…'
			return this.state.city || '点击定位'
		},
		shownPoints() {
			const list = this.points.filter(p => this.state.mapFilters.length === 0 || this.state.mapFilters.includes(p.type))
			const me = this.myPos
			if (!me) return list
			// 有真实定位就按到我的距离排序，并标出公里数
			return list
				.map(p => ({ ...p, km: percentDistanceKm(me, { x: p.x, y: p.y }) }))
				.sort((a, b) => a.km - b.km)
		}
	},
	onShow() {
		this.loadPoints()
		this.ensureLocated()
	},
	methods: {
		async ensureLocated() {
			const s = this.state.locState
			if (s === 'ok' || s === 'locating' || s === 'fail') return
			try {
				await locateMe()
			} catch (e) {
				console.warn('[地图] 定位失败：', e.message)
			}
		},
		async relocate() {
			try {
				const r = await locateMe(true)
				toast('已定位到 ' + r.label)
			} catch (e) {
				toast(e.message || '定位失败')
			}
		},
		async loadPoints() {
			try {
				const list = await fetchPoints()
				if (list && list.length) this.points = list
			} catch (e) {
				console.warn('[地图] 点位改用本地数据：', e.message)
			}
		},
		go(url) { uni.navigateTo({ url }) },
		/* 打开面板时把已生效的条件拷进草稿，改动只停在草稿里 */
		toggleFilter() {
			if (this.filterOpen) {
				this.closeFilter()
				return
			}
			this.draftFilters = this.state.mapFilters.slice()
			this.filterOpen = true
		},
		/* 点 chip 只改草稿，不立刻筛选 */
		toggleType(t) {
			const i = this.draftFilters.indexOf(t)
			if (i >= 0) this.draftFilters.splice(i, 1)
			else this.draftFilters.push(t)
		},
		clearDraft() {
			this.draftFilters.splice(0, this.draftFilters.length)
		},
		applyFilters() {
			this.state.mapFilters.splice(0, this.state.mapFilters.length, ...this.draftFilters)
			this.filterOpen = false
		},
		closeFilter() {
			this.filterOpen = false
		},
		openPoint(p) {
			state.selectedPoint = p.id
			// 新上报的点位还没有关联动物档案，避免跳到空详情页
			if (!p.animal) {
				uni.showToast({ title: '该点位暂无关联档案', icon: 'none' })
				return
			}
			uni.navigateTo({ url: '/pages/animal/animal?id=' + p.animal })
		}
	}
}
</script>

<style scoped>
.map-page { padding-bottom: 0; }
.mapbox { position: relative; height: 760rpx; margin: 0; overflow: hidden; background: #EFEADF; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(#E4DCCB 1rpx, transparent 1rpx), linear-gradient(90deg,#E4DCCB 1rpx, transparent 1rpx); background-size: 80rpx 80rpx; }
.road { position: absolute; background: #FFFDF8; border: 1rpx solid #E7DFCE; }
.mr1 { left: -10%; top: 30%; width: 120%; height: 46rpx; transform: rotate(-8deg); }
.mr2 { left: 20%; top: -10%; width: 46rpx; height: 120%; transform: rotate(10deg); }
.mr3 { left: -10%; top: 72%; width: 120%; height: 34rpx; transform: rotate(4deg); }
.water { position: absolute; right: -60rpx; bottom: -40rpx; width: 320rpx; height: 240rpx; background: #D9E9F2; border-radius: 50%; transform: rotate(-20deg); }
.filter-bar { position: absolute; left: 20rpx; right: 20rpx; top: 20rpx; display: flex; align-items: center; justify-content: space-between; gap: 12rpx; z-index: 5; }
.fb { background: #FFF; border-radius: 999rpx; padding: 10rpx 24rpx; font-size: 24rpx; box-shadow: var(--shadow); }
.fb.addr { display: flex; align-items: center; gap: 6rpx; font-weight: 700; max-width: 360rpx; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.fb-pin { width: 26rpx; height: 26rpx; flex: 0 0 auto; }
.fb-right { display: flex; gap: 12rpx; }
/* 筛选按钮有选中项时点亮 */
.fb.on { background: var(--y); color: #4A3A12; font-weight: 700; box-shadow: 0 6rpx 14rpx rgba(255,179,0,.35); }
/* 筛选浮层 */
.fp-mask { position: absolute; inset: 0; z-index: 6; }
.filter-pop { position: absolute; right: 20rpx; top: 100rpx; width: 470rpx; z-index: 7; background: #FFF; border-radius: 24rpx; padding: 22rpx 24rpx 18rpx; box-shadow: 0 12rpx 32rpx rgba(74,58,30,.16); }
.fp-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16rpx; }
.fp-title { font-size: 24rpx; font-weight: 700; color: var(--text); }
.fp-clear { font-size: 22rpx; color: var(--muted); }
.fp-chips { display: flex; flex-wrap: wrap; gap: 14rpx; }
.fchip { padding: 12rpx 26rpx; border-radius: 999rpx; border: 1rpx solid var(--line); background: #FDFBF6; color: #6B6155; font-size: 24rpx; transition: all .15s; }
.fchip.on { background: linear-gradient(135deg, var(--y), var(--y2)); border-color: transparent; color: #4A3A12; font-weight: 700; box-shadow: 0 6rpx 14rpx rgba(255,179,0,.32); }
.fp-done { margin-top: 18rpx; height: 68rpx; line-height: 68rpx; text-align: center; border-radius: 999rpx; background: var(--y-soft); color: #8A6A12; font-size: 24rpx; font-weight: 700; transition: all .15s; }
/* 选了条件，完成按钮才亮起来 */
.fp-done.on { background: linear-gradient(135deg, var(--y), var(--y2)); color: #4A3A12; box-shadow: 0 8rpx 18rpx rgba(255,179,0,.38); }
/* 我的位置：呼吸圈 */
.me { position: absolute; transform: translate(-50%,-50%); z-index: 6; width: 40rpx; height: 40rpx; }
.me-ring { position: absolute; inset: 0; border-radius: 50%; background: rgba(75,143,214,.18); animation: mePulse 2.2s ease-out infinite; }
.me-dot { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 22rpx; height: 22rpx; border-radius: 50%; background: #4B8FD6; border: 4rpx solid #FFF; box-shadow: 0 4rpx 10rpx rgba(75,143,214,.35); }
@keyframes mePulse { 0% { transform: scale(.6); opacity: .9 } 100% { transform: scale(2.1); opacity: 0 } }
.pkm { font-size: 22rpx; color: var(--y2); flex: 0 0 auto; }
.mpin { position: absolute; transform: translate(-50%,-50%); z-index: 4; text-align: center; }
.pin-emoji { font-size: 52rpx; filter: drop-shadow(0 4rpx 6rpx rgba(0,0,0,.2)); }
.bubble { position: absolute; bottom: 54rpx; left: 50%; transform: translateX(-50%); width: 280rpx; background: #FFF; border-radius: 14rpx; padding: 14rpx; font-size: 22rpx; box-shadow: var(--shadow); z-index: 6; }
.pin-report { position: absolute; right: 24rpx; bottom: 24rpx; width: 88rpx; height: 88rpx; border-radius: 50%; background: var(--y); font-size: 52rpx; line-height: 82rpx; text-align: center; z-index: 5; box-shadow: 0 8rpx 20rpx rgba(255,179,0,.4); }
.drawer { position: relative; background: #FFF; border-radius: 28rpx 28rpx 0 0; margin-top: -28rpx; padding-top: 8rpx; min-height: 500rpx; }
.handle { text-align: center; color: #D8D0C0; letter-spacing: 4rpx; font-size: 22rpx; padding: 10rpx; }
.pmtitle { font-size: 26rpx; font-weight: 700; }
.clip { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
