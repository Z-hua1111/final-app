<template>
	<view class="page home">
		<!-- 顶部区域 -->
		<view class="hero">
			<view class="hero-top">
				<view class="hero-loc" @click="openPicker">
					<image class="i-pin" src="/static/icons/pin.svg" mode="aspectFit"></image>
					<text class="loc-txt" :class="{ loading: state.locState === 'locating' }">{{ cityText }}</text>
					<text class="caret">▾</text>
				</view>
				<view class="hero-actions">
					<view class="bell" @click="go('/pages/chatList/chatList')">
						<image class="i-bell" src="/static/icons/chat.svg" mode="aspectFit"></image>
						<i></i>
					</view>
					<view class="bell" @click="go('/pages/messages/messages')">
						<image class="i-bell" src="/static/icons/bell.svg" mode="aspectFit"></image>
						<i v-if="state.msgUnread > 0"></i>
					</view>
				</view>
			</view>
			<h2 class="hello">你好，星友</h2>
			<p class="sub">今天附近也有毛孩子需要帮助</p>
			<view class="search">
				<image class="i-search" src="/static/icons/search.svg" mode="aspectFit"></image>
				<input v-model="keyword" placeholder="搜索动物、求助与物资" placeholder-class="ph" confirm-type="search" @confirm="search" />
				<text class="tag y" @click="search">搜索</text>
			</view>
		</view>

		<!-- 快捷入口 -->
		<view class="quick">
			<view v-for="q in quicks" :key="q[2]" class="q" @click="go(q[2])">
				<b class="chip">
					<image v-if="q[0].indexOf('/static') === 0" class="chip-img" :src="q[0]" mode="aspectFit"></image>
					<span v-else v-html="q[0]"></span>
				</b><span>{{ q[1] }}</span>
			</view>
		</view>

		<!-- 公告轮播（可左右滑动 + 自动播放），标题样式与「紧急求助」一致 -->
		<view class="sec-h notice-sec">
			<h2>公告</h2>
			<text class="more">{{ noticeIdx + 1 }}/{{ notices.length }}</text>
		</view>
		<view class="carousel">
			<swiper class="notice-swiper" :current="noticeIdx" @change="onNoticeChange" :autoplay="true" :interval="4000" :duration="400" :circular="true">
				<swiper-item v-for="(n, i) in notices" :key="i">
					<view class="ct">{{ n.t }}</view>
					<view class="cd">{{ n.d }}</view>
				</swiper-item>
			</swiper>
			<view class="dots"><i v-for="(n, i) in notices" :key="i" :class="{ on: i === noticeIdx }"></i></view>
		</view>

		<!-- 紧急求助 -->
		<view class="sec-h"><h2>紧急求助</h2><text class="more" @click="switchTo('/pages/map/map')">地图查看 ›</text></view>
		<scroll-view scroll-x class="hscroll">
			<view v-for="a in urgent" :key="a.id" class="hcard" @click="go('/pages/animal/animal?id=' + a.id)">
				<view class="thumb" :style="{ background: a.bg }">
					<image v-if="a.cover" class="thumb-img" :src="a.cover" mode="aspectFill"></image>
					<text v-else>{{ a.emoji }}</text>
				</view>
				<view class="grow">
					<view class="hname">{{ a.name }} · {{ a.type }}</view>
					<view class="muted clip">{{ a.desc }}…</view>
					<view style="margin-top:8rpx"><text class="tag r">紧急</text></view>
				</view>
			</view>
		</scroll-view>

		<!-- 附近待领养 -->
		<view class="sec-h"><h2>附近待领养</h2><text class="more" @click="switchTo('/pages/adopt/adopt')">查看全部 ›</text></view>
		<view class="grid2">
			<animal-card v-for="a in adoptable" :key="a.id" :animal="a" @click="go('/pages/animal/animal?id=' + a.id)" />
		</view>
		<view style="height:140rpx"></view>

		<!-- 位置选择 -->
		<view v-if="picker" class="pk-mask" @click="picker = false">
			<view class="pk-panel" @click.stop>
				<view class="pk-head">
					<text class="pk-title">选择位置</text>
					<text class="pk-close" @click="picker = false">✕</text>
				</view>
				<view class="pk-current" @click="relocate">
					<image class="pk-pin" src="/static/icons/pin.svg" mode="aspectFit"></image>
					<view class="grow">
						<view class="pk-t">{{ state.locState === 'locating' ? '正在定位…' : '使用当前定位' }}</view>
						<view class="pk-s">{{ coordText }}</view>
					</view>
					<text class="tag y">{{ state.locState === 'ok' ? '已定位' : '重试' }}</text>
				</view>
				<text class="pk-tip">桂林市范围内按距离排序，可直接选择</text>
				<scroll-view scroll-y class="pk-list">
					<view v-for="d in districtList" :key="d.name" class="pk-item" :class="{ on: state.town === d.name }" @click="pickDistrict(d)">
						<text class="grow">{{ d.name }}</text>
						<text class="pk-km">{{ d.kmLabel }}</text>
						<text v-if="state.town === d.name" class="pk-check">✓</text>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import { state, animals, notices, toast, locateMe, setCityManually } from '@/store/index.js'
import { fetchAnimals } from '@/utils/api.js'
import { GUILIN_DISTRICTS, distanceKm } from '@/utils/location.js'
export default {
	data() {
		return {
			state,
			notices,
			noticeIdx: 0,
			animals: animals.slice(),
			keyword: '',
			picker: false,
			quicks: [
				['/static/quick/report.png', '一键上报', '/pages/report/report?mode=quick'],
				['/static/quick/supply.png', '物资互助', '/pages/supply/supply'],
				['/static/quick/educate.png', '科普中心', '/pages/educate/educate'],
				['/static/quick/scene.png', '领养问答', '/pages/scene/scene']
			]
		}
	},
	computed: {
		urgent() { return [this.animals[1], this.animals[0]] },
		adoptable() { return this.animals.filter(a => a.status === '待领养') },
		cityText() {
			// 默认先按桂林市七星区显示，拿到 GPS 后再改成实际区县，避免一直卡在「定位中」
			return this.state.city || '桂林市七星区'
		},
		coordText() {
			if (!this.state.lat) return this.state.locState === 'locating' ? '正在获取坐标' : (this.state.locMsg || '未获取到坐标')
			const acc = this.state.locAccuracy ? ' · 精度 ' + Math.round(this.state.locAccuracy) + 'm' : ''
			return this.state.lat.toFixed(5) + ', ' + this.state.lng.toFixed(5) + acc
		},
		districtList() {
			return GUILIN_DISTRICTS.map((d) => {
				let kmLabel = ''
				if (this.state.lat) {
					const km = distanceKm(this.state.lat, this.state.lng, d.lat, d.lng)
					kmLabel = km < 1 ? '就在附近' : '约 ' + km.toFixed(0) + ' km'
				}
				return { ...d, kmLabel }
			}).sort((a, b) => {
				if (!this.state.lat) return 0
				return distanceKm(this.state.lat, this.state.lng, a.lat, a.lng) - distanceKm(this.state.lat, this.state.lng, b.lat, b.lng)
			})
		}
	},
	onShow() {
		this.loadAnimals()
		this.ensureLocated()
	},
	methods: {
		async loadAnimals() {
			try {
				const list = await fetchAnimals()
				if (list && list.length) this.animals = list
			} catch (e) {
				// 后端没开就继续用本地演示数据，不打扰用户
				console.warn('[首页] 动物列表改用本地数据：', e.message)
			}
		},
		/** 首次进入或从其它页返回时定位；已定位过就直接用缓存结果，失败过就不再反复弹权限 */
		async ensureLocated() {
			const s = this.state.locState
			if (s === 'ok' || s === 'locating' || s === 'fail') return
			try {
				await locateMe()
			} catch (e) {
				console.warn('[首页] 定位失败：', e.message)
			}
		},
		async relocate() {
			try {
				const r = await locateMe(true)
				toast('已定位到 ' + r.label)
				this.picker = false
			} catch (e) {
				toast(e.message || '定位失败')
			}
		},
		openPicker() { this.picker = true },
		pickDistrict(d) {
			setCityManually('桂林市' + d.name)
			this.picker = false
			toast('已切换到桂林市' + d.name)
		},
		go(url) { uni.navigateTo({ url }) },
		switchTo(url) { uni.switchTab({ url }) },
		onNoticeChange(e) { this.noticeIdx = e.detail.current },
		search() {
				const kw = (this.keyword || '').trim()
				if (!kw) { uni.showToast({ title: '输入要搜索的内容', icon: 'none' }); return }
				uni.navigateTo({ url: '/pages/search/search?kw=' + encodeURIComponent(kw) })
			}
	}
}
</script>

<style scoped>
.home { padding-bottom: 0; }
.hero { background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 60rpx 28rpx 28rpx; border-radius: 0 0 36rpx 36rpx; }
.hero-top { display: flex; align-items: center; justify-content: space-between; }
.hero-loc { display: flex; align-items: center; gap: 8rpx; font-size: 24rpx; font-weight: 700; }
.loc-txt { line-height: 1.2; }
.i-pin { width: 28rpx; height: 28rpx; flex: 0 0 auto; }
.caret { font-size: 18rpx; color: #8C8272; }
.hero-actions { display: flex; align-items: center; gap: 18rpx; }
.bell { width: 44rpx; height: 44rpx; position: relative; display: flex; align-items: center; justify-content: center; }
.i-bell { width: 38rpx; height: 38rpx; }
.bell i { position: absolute; right: 2rpx; top: 2rpx; width: 14rpx; height: 14rpx; background: var(--red); border-radius: 50%; }
.hello { font-size: 40rpx; margin: 24rpx 0 6rpx; }
.sub { font-size: 24rpx; color: #8C8272; margin: 0 0 24rpx; }
.search { display: flex; align-items: center; gap: 12rpx; background: #FFF; border-radius: 999rpx; padding: 12rpx 16rpx 12rpx 24rpx; }
.i-search { width: 30rpx; height: 30rpx; flex: 0 0 auto; }
.search input { flex: 1; font-size: 26rpx; }
.ph { color: #B9B0A0; }
.quick { display: flex; gap: 12rpx; margin: 24rpx 28rpx 0; background: #FFF; border-radius: 24rpx; padding: 24rpx 12rpx; box-shadow: var(--shadow); }
.q { flex: 1; background: transparent; border-radius: 18rpx; padding: 12rpx 8rpx; text-align: center; box-shadow: none; }
.q .chip { display: flex; width: 76rpx; height: 76rpx; border-radius: 22rpx; align-items: center; justify-content: center; margin: 0 auto 4rpx; background: transparent; }
.q .chip-img { width: 76rpx; height: 76rpx; border-radius: 22rpx; }
.q span { display: block; font-size: 22rpx; margin-top: 8rpx; }
.notice-sec { margin-bottom: 12rpx; }
.carousel { margin: 0 28rpx; background: var(--y-soft); border: 1rpx solid var(--y-line); border-radius: 18rpx; padding: 20rpx 24rpx 16rpx; }
.notice-swiper { height: 118rpx; }
.ct { font-size: 26rpx; font-weight: 700; margin-top: 4rpx; }
.cd { font-size: 22rpx; color: #8C8272; margin-top: 8rpx; line-height: 1.5; }
.dots { display: flex; justify-content: center; gap: 8rpx; margin-top: 4rpx; }
.dots i { width: 12rpx; height: 12rpx; border-radius: 50%; background: #E7C878; }
.dots i.on { background: var(--y2); width: 28rpx; border-radius: 6rpx; }
.hscroll { white-space: nowrap; padding: 0 28rpx; }
.hcard { display: inline-flex; width: 560rpx; gap: 16rpx; background: #FFF; border-radius: 18rpx; padding: 16rpx; margin-right: 16rpx; box-shadow: var(--shadow); white-space: normal; vertical-align: top; }
.thumb { width: 150rpx; height: 150rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 76rpx; flex: 0 0 auto; overflow: hidden; }
.thumb-img { width: 100%; height: 100%; border-radius: 14rpx; }
.hname { font-size: 26rpx; font-weight: 700; }
.clip { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; margin: 0 28rpx; }

/* ===== 位置选择面板 ===== */
.loc-txt.loading { color: #8C8272; font-weight: 500; }
.pk-mask { position: fixed; inset: 0; background: rgba(51,46,38,.42); z-index: 90; display: flex; align-items: flex-end; }
.pk-panel { width: 100%; background: #FFF; border-radius: 32rpx 32rpx 0 0; padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom)); max-height: 78vh; display: flex; flex-direction: column; }
.pk-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20rpx; }
.pk-title { font-size: 30rpx; font-weight: 700; }
.pk-close { font-size: 28rpx; color: var(--muted); padding: 0 8rpx; }
.pk-current { display: flex; align-items: center; gap: 16rpx; background: linear-gradient(135deg,#FFF6E4,#FFE9C2); border-radius: 20rpx; padding: 22rpx; }
.pk-pin { width: 34rpx; height: 34rpx; flex: 0 0 auto; }
.pk-t { font-size: 26rpx; font-weight: 700; }
.pk-s { font-size: 22rpx; color: #8C8272; margin-top: 6rpx; }
.pk-tip { font-size: 22rpx; color: var(--muted); margin: 22rpx 4rpx 10rpx; }
.pk-list { flex: 1; max-height: 52vh; }
.pk-item { display: flex; align-items: center; gap: 12rpx; padding: 24rpx 20rpx; border-bottom: 1rpx solid var(--line); font-size: 26rpx; }
.pk-item:last-child { border-bottom: none; }
.pk-item.on { background: var(--y-soft); border-radius: 14rpx; font-weight: 700; color: #8A6A12; }
.pk-km { font-size: 22rpx; color: var(--muted); }
.pk-check { color: var(--y2); font-weight: 700; }
</style>
