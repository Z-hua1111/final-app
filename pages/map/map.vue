<template>
	<view class="page map-page">
		<view class="status-hold"></view>
		<view class="mapbox">
			<view class="grid"></view>
			<view class="road mr1"></view>
			<view class="road mr2"></view>
			<view class="road mr3"></view>
			<view class="water"></view>
			<view class="filter-bar">
				<text class="fb" @click="filterSheet">筛选 ▾ {{ state.mapFilters.length ? '(' + state.mapFilters.length + ')' : '' }}</text>
				<text class="fb" @click="state.mapFilters = []">重置</text>
			</view>
			<view v-for="p in shownPoints" :key="p.id" class="mpin" :style="{ left: p.x + '%', top: p.y + '%' }" @click="state.selectedPoint = p.id">
				<view v-if="state.selectedPoint === p.id" class="bubble"><b>{{ p.title }}</b><br>{{ p.type }} · {{ p.contact }}</view>
				<text class="pin-emoji">{{ p.emoji }}</text>
			</view>
			<view class="pin-report" @click="go('/pages/report/report?mode=pin')">＋</view>
		</view>

		<view class="drawer">
			<view class="handle">━━</view>
			<view class="sec-h"><h2>附近点位（{{ shownPoints.length }}）</h2><text class="more">按距离排序</text></view>
			<view v-for="p in shownPoints" :key="p.id" class="menu-item" @click="openPoint(p)">
				<text class="mi">{{ p.emoji }}</text>
				<view class="grow">
					<view class="pmtitle">{{ p.title }}</view>
					<view class="muted clip">{{ p.desc }}…</view>
				</view>
				<text class="arrow">›</text>
			</view>
			<view style="height:140rpx"></view>
		</view>
	</view>
</template>

<script>
import { state, points } from '@/store/index.js'
import { fetchPoints } from '@/utils/api.js'
export default {
	data() {
		return { state, points: points.slice(), types: ['紧急求助', '固定投喂点', '救助站', 'TNR 待抓捕', '待领养'] }
	},
	computed: {
		shownPoints() {
			return this.points.filter(p => this.state.mapFilters.length === 0 || this.state.mapFilters.includes(p.type))
		}
	},
	onShow() {
		this.loadPoints()
	},
	methods: {
		async loadPoints() {
			try {
				const list = await fetchPoints()
				if (list && list.length) this.points = list
			} catch (e) {
				console.warn('[地图] 点位改用本地数据：', e.message)
			}
		},
		go(url) { uni.navigateTo({ url }) },
		filterSheet() {
			uni.showActionSheet({
				itemList: this.types,
				success: (e) => {
					const t = this.types[e.tapIndex]
					const i = this.state.mapFilters.indexOf(t)
					if (i >= 0) this.state.mapFilters.splice(i, 1)
					else this.state.mapFilters.push(t)
				}
			})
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
.status-hold { height: 60rpx; background: #EEE6D6; }
.map-page { padding-bottom: 0; }
.mapbox { position: relative; height: 760rpx; margin: 0; overflow: hidden; background: #EFEADF; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(#E4DCCB 1rpx, transparent 1rpx), linear-gradient(90deg,#E4DCCB 1rpx, transparent 1rpx); background-size: 80rpx 80rpx; }
.road { position: absolute; background: #FFFDF8; border: 1rpx solid #E7DFCE; }
.mr1 { left: -10%; top: 30%; width: 120%; height: 46rpx; transform: rotate(-8deg); }
.mr2 { left: 20%; top: -10%; width: 46rpx; height: 120%; transform: rotate(10deg); }
.mr3 { left: -10%; top: 72%; width: 120%; height: 34rpx; transform: rotate(4deg); }
.water { position: absolute; right: -60rpx; bottom: -40rpx; width: 320rpx; height: 240rpx; background: #D9E9F2; border-radius: 50%; transform: rotate(-20deg); }
.filter-bar { position: absolute; left: 20rpx; right: 20rpx; top: 20rpx; display: flex; justify-content: space-between; z-index: 5; }
.fb { background: #FFF; border-radius: 999rpx; padding: 10rpx 24rpx; font-size: 24rpx; box-shadow: var(--shadow); }
.mpin { position: absolute; transform: translate(-50%,-50%); z-index: 4; text-align: center; }
.pin-emoji { font-size: 52rpx; filter: drop-shadow(0 4rpx 6rpx rgba(0,0,0,.2)); }
.bubble { position: absolute; bottom: 54rpx; left: 50%; transform: translateX(-50%); width: 280rpx; background: #FFF; border-radius: 14rpx; padding: 14rpx; font-size: 22rpx; box-shadow: var(--shadow); z-index: 6; }
.pin-report { position: absolute; right: 24rpx; bottom: 24rpx; width: 88rpx; height: 88rpx; border-radius: 50%; background: var(--y); font-size: 52rpx; line-height: 82rpx; text-align: center; z-index: 5; box-shadow: 0 8rpx 20rpx rgba(255,179,0,.4); }
.drawer { position: relative; background: #FFF; border-radius: 28rpx 28rpx 0 0; margin-top: -28rpx; padding-top: 8rpx; min-height: 500rpx; }
.handle { text-align: center; color: #D8D0C0; letter-spacing: 4rpx; font-size: 22rpx; padding: 10rpx; }
.pmtitle { font-size: 26rpx; font-weight: 700; }
.clip { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
