<template>
	<view class="page home">
		<!-- 顶部区域 -->
		<view class="hero">
			<view class="hero-watermark"><image src="/static/icons/paw.svg" mode="aspectFit"></image></view>
			<view class="hero-top">
				<view class="hero-loc" @click="refreshLocation">
					<image class="i-pin" src="/static/icons/pin.svg" mode="aspectFit"></image>
					<text class="loc-txt" :class="{ loading: state.locState === 'locating' }">{{ cityText }}</text>
				</view>
				<view class="hero-actions">
					<view class="bell" @click="go('/pages/messages/messages')">
						<image class="i-bell" src="/static/icons/bell.svg" mode="aspectFit"></image>
						<i v-if="totalUnread > 0"></i>
					</view>
				</view>
			</view>
			<h2 class="hello">你好，星友</h2>
			<p class="sub">{{ subtitle }}</p>
		</view>
		<view class="search-card">
			<view class="search">
				<image class="i-search" src="/static/icons/search.svg" mode="aspectFit"></image>
				<input v-model="keyword" placeholder="搜索动物、求助与物资" placeholder-class="ph" confirm-type="search" @confirm="search" />
				<text class="search-action" @click="search">搜索</text>
			</view>
		</view>

		<!-- 快捷入口 -->
		<view class="quick">
			<view v-for="q in quicks" :key="q[2]" class="q" @click="go(q[2])">
				<b class="chip">
					<image v-if="q[0].indexOf('/static') === 0" class="chip-img" :src="q[0]" mode="aspectFit"></image>
					<span v-else v-html="q[0]"></span>
				</b>
				<text class="q-label">{{ q[1] }}</text>
				<text class="q-desc">{{ q[3] }}</text>
			</view>
		</view>

		<!-- 公告轮播（可左右滑动 + 自动播放），标题样式与「紧急求助」一致 -->
		<view class="sec-h notice-sec">
			<view class="notice-title">
				<image class="notice-star" src="/static/icons/star.svg" mode="aspectFit"></image>
				<h2>公告</h2>
			</view>
			<text class="more">{{ noticeIdx + 1 }}/{{ notices.length }}</text>
		</view>
		<view class="carousel">
			<swiper class="notice-swiper" :current="noticeIdx" @change="onNoticeChange" :autoplay="true" :interval="4000" :duration="400" :circular="true">
				<swiper-item v-for="(n, i) in notices" :key="i">
					<view class="notice-content">
						<view class="notice-text">
							<view class="ct">{{ n.t }}</view>
							<view class="cd">{{ n.d }}</view>
						</view>
					</view>
				</swiper-item>
			</swiper>
			<view class="dots"><i v-for="(n, i) in notices" :key="i" :class="{ on: i === noticeIdx }"></i></view>
		</view>

		<!-- 紧急求助 -->
		<view class="sec-h">
			<view class="sec-title"><view class="sec-paw"><image src="/static/icons/map-paw.svg" mode="aspectFit"></image></view><h2>紧急求助</h2></view><text class="more" @click="switchTo('/pages/map/map')">地图查看 ›</text>
		</view>
		<scroll-view scroll-x class="hscroll">
			<view v-for="a in urgent" :key="a.id" class="hcard" @click="go('/pages/animal/animal?id=' + a.id)">
				<view class="thumb" :style="{ background: a.bg }">
					<image v-if="a.cover" class="thumb-img" :src="a.cover" mode="aspectFill"></image>
					<text v-else>{{ a.emoji }}</text>
				</view>
				<view class="grow">
					<view class="hname">{{ a.name }} · {{ a.type }}</view>
					<view class="muted clip">{{ a.desc }}…</view>
						<view class="muted hloc">{{ (a.loc || '').split(' · ')[0] }}</view>
					<view style="margin-top:8rpx"><text class="tag r">紧急</text></view>
				</view>
			</view>
		</scroll-view>

		<!-- 附近待领养 -->
		<view class="sec-h">
			<view class="sec-title"><view class="sec-paw"><image src="/static/icons/map-paw.svg" mode="aspectFit"></image></view><h2>附近待领养</h2></view><text class="more" @click="switchTo('/pages/adopt/adopt')">查看全部 ›</text>
		</view>
		<view class="grid2">
			<animal-card v-for="a in adoptable" :key="a.id" :animal="a" @click="go('/pages/animal/animal?id=' + a.id)" />
		</view>
		<view style="height:140rpx"></view>
	</view>
</template>

<script>
import { state, animals, notices, toast, locateMe, startLocateWatch, syncChatUnread } from '@/store/index.js'
import { fetchAnimals, fetchReportedPoints } from '@/utils/api.js'
export default {
	data() {
		return {
			state,
			notices,
			noticeIdx: 0,
			animals: animals.slice(),
			keyword: '',
			pendingReports: 0,
			quicks: [
				['/static/icons/quick-report.svg', '一键上报', '/pages/report/report?mode=quick', '发现流浪动物'],
				['/static/icons/quick-supply.svg', '物资互助', '/pages/supply/supply', '捐赠或申请物资'],
				['/static/icons/quick-book.svg', '科普中心', '/pages/educate/educate', '科普救助知识'],
				['/static/icons/quick-quiz.svg', '领养问答', '/pages/scene/scene', '领养相关咨询']
			]
		}
	},
	computed: {
		urgent() { return [this.animals[4], this.animals[1]].filter(Boolean) },
		adoptable() { return this.animals.filter(a => a.status === '待领养') },
		totalUnread() { return Number(this.state.chatUnread || 0) + Number(this.state.msgUnread || 0) },
		subtitle() { return `${this.adoptable.length} 只动物待领养 · ${this.pendingReports} 条上报待处理` },
		cityText() {
			// 有真实定位就显示到区县级（如 桂林市灵川县），还没定位完就显示占位文案
			if (this.state.city) return this.state.city
			return this.state.locState === 'locating' || this.state.locState === 'idle' ? '定位中…' : '桂林市'
		}
	},
	onShow() {
		this.loadAnimals()
		this.loadPendingReports()
		this.ensureLocated()
		this.refreshUnread()
	},
	methods: {
		/** 每次回到首页刷新两个红点：在线会话未读 + 系统消息未读 */
		async refreshUnread() {
			await syncChatUnread()
		},
		async loadAnimals() {
			try {
				const list = await fetchAnimals()
				if (list && list.length) this.animals = list
			} catch (e) {
				// 后端没开就继续用本地演示数据，不打扰用户
				console.warn('[首页] 动物列表改用本地数据：', e.message)
			}
		},
		/** 上报待处理数量：未关联动物档案的求助点位视为待处理 */
		async loadPendingReports() {
			try {
				const list = await fetchReportedPoints()
				this.pendingReports = (list || []).filter(p => p.userId && !p.animalId).length
			} catch (e) {
				this.pendingReports = 0
			}
		},
		/** 每次回到首页静默刷新一次位置（20 秒内不重复请求）；定位成功后开启移动监听，换地方自动更新 */
		async ensureLocated() {
			const s = this.state.locState
			if (s === 'locating' || s === 'fail') return
			const stale = !this.state.locAt || Date.now() - this.state.locAt > 20000
			if (s === 'ok' && !stale) {
				startLocateWatch()
				return
			}
			try {
				await locateMe(true)
				startLocateWatch()
			} catch (e) {
				console.warn('[首页] 定位失败：', e.message)
			}
		},
		/** 点左上角位置可手动刷新定位（无弹窗），权限被拒时也靠它重试 */
		async refreshLocation() {
			if (this.state.locState === 'locating') return
			try {
				const r = await locateMe(true)
				startLocateWatch()
				toast('已定位到 ' + r.label)
			} catch (e) {
				toast(e.message || '定位失败')
			}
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
.hero { position: relative; overflow: hidden; background: #FFF4DC; padding: 48rpx 28rpx 56rpx; border-radius: 0 0 36rpx 36rpx; }
.hero-watermark { position: absolute; right: 16rpx; top: 58%; width: 168rpx !important; height: 168rpx !important; opacity: 0.2; }
.hero-watermark image { width: 100% !important; height: 100% !important; display: block; }
.hero-top, .hello, .sub { position: relative; z-index: 1; }
.hero-top { display: flex; align-items: center; justify-content: space-between; }
.hero-loc { display: flex; align-items: center; gap: 8rpx; font-size: 22rpx; font-weight: 700; min-width: 0; flex: 1; padding: 6rpx 0; color: #7D7364; }
.loc-txt { line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.i-pin { width: 28rpx !important; height: 28rpx !important; flex: 0 0 auto; }
.hero-actions { display: flex; align-items: center; gap: 18rpx; flex: 0 0 auto; }
.bell { width: 44rpx; height: 44rpx; position: relative; display: flex; align-items: center; justify-content: center; }
.i-bell { width: 38rpx !important; height: 38rpx !important; display: block; }
.bell i { position: absolute; right: 2rpx; top: 2rpx; width: 14rpx; height: 14rpx; background: #8A6A12; border-radius: 50%; }
.hello { font-size: 38rpx; font-weight: 700; margin: 24rpx 0 6rpx; }
.sub { font-size: 24rpx; color: #8C8272; margin: 0; }
.search-card { position: relative; z-index: 2; margin: -32rpx 28rpx 0; background: #FFF; border: 1rpx solid var(--line); border-radius: 999rpx; padding: 12rpx 16rpx 12rpx 24rpx; box-shadow: var(--shadow); }
.search { display: flex; align-items: center; gap: 12rpx; background: transparent; border-radius: 999rpx; padding: 0; }
.i-search { width: 30rpx !important; height: 30rpx !important; flex: 0 0 auto; display: block; }
.search input { flex: 1; font-size: 26rpx; }
.ph { color: #B9B0A0; }
.search-action { flex: 0 0 auto; color: #5A4630; font-size: 26rpx; font-weight: 400; }
.quick { display: flex; gap: 12rpx; margin: 24rpx 28rpx 0; background: #FFF; border: 1rpx solid var(--line); border-radius: 24rpx; padding: 24rpx 12rpx; box-shadow: var(--shadow); }
.q { flex: 1; background: transparent; border-radius: 18rpx; padding: 12rpx 8rpx; text-align: center; box-shadow: none; }
.q .chip { display: flex; width: 72rpx; height: 72rpx; border-radius: 50%; align-items: center; justify-content: center; margin: 0 auto 10rpx; background: var(--y-soft); }
.q .chip-img { width: 44rpx !important; height: 44rpx !important; display: block; }
.q-label { display: block; font-size: 24rpx; line-height: 1.3; font-weight: 400; }
.q-desc { display: block; font-size: 22rpx; line-height: 1.35; color: #7D7364; margin-top: 4rpx; }
.notice-sec { margin-bottom: 12rpx; }
.notice-title, .sec-title { display: flex; align-items: center; gap: 10rpx; }
.sec-paw { width: 28rpx !important; height: 28rpx !important; opacity: 0.65; flex: 0 0 auto; }
.sec-paw image { width: 100% !important; height: 100% !important; display: block; }
.carousel { margin: 0 28rpx; background: #FFF; border: 1rpx solid var(--line); border-radius: 18rpx; padding: 20rpx 24rpx 16rpx; box-shadow: var(--shadow); }
.notice-swiper { height: 118rpx; }
.notice-content { display: flex; align-items: center; gap: 16rpx; height: 100%; }
.notice-star { width: 30rpx !important; height: 30rpx !important; flex: 0 0 auto; display: block; }
.notice-text { flex: 1; min-width: 0; }
.ct { font-size: 26rpx; font-weight: 400; margin-top: 4rpx; }
.cd { font-size: 22rpx; color: #8C8272; margin-top: 8rpx; line-height: 1.5; }
.dots { display: flex; justify-content: center; gap: 8rpx; margin-top: 4rpx; }
.dots i { width: 12rpx; height: 12rpx; border-radius: 50%; background: #E7C878; }
.dots i.on { background: var(--y2); width: 28rpx; border-radius: 6rpx; }
.hscroll { white-space: nowrap; padding: 0 28rpx; }
.hcard { display: inline-flex; width: 500rpx; gap: 16rpx; background: #FFF; border: 1rpx solid var(--line); border-radius: 20rpx; padding: 16rpx; margin-right: 16rpx; box-shadow: var(--shadow); white-space: normal; vertical-align: top; }
.thumb { width: 150rpx; height: 150rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 76rpx; flex: 0 0 auto; overflow: hidden; }
.thumb-img { width: 100%; height: 100%; border-radius: 14rpx; }
.hname { font-size: 26rpx; font-weight: 400; }
.sec-h .more { font-weight: 400; color: var(--y2); }
.hloc { margin-top: 8rpx; }
.clip { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; margin: 0 28rpx; }
.loc-txt.loading { color: #8C8272; font-weight: 500; }
</style>
