<template>
	<view class="page home">
		<!-- 顶部区域 -->
		<view class="hero">
			<view class="hero-top">
				<view class="hero-loc" @click="refreshLocation">
					<image class="i-pin" src="/static/icons/pin.svg" mode="aspectFit"></image>
					<text class="loc-txt" :class="{ loading: state.locState === 'locating' }">{{ cityText }}</text>
				</view>
				<view class="hero-actions">
					<view class="bell" @click="go('/pages/chatList/chatList')">
						<image class="i-bell" src="/static/icons/chat.svg" mode="aspectFit"></image>
						<i v-if="state.chatUnread > 0"></i>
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
	</view>
</template>

<script>
import { state, animals, notices, toast, locateMe, startLocateWatch, syncChatUnread } from '@/store/index.js'
import { fetchAnimals } from '@/utils/api.js'
export default {
	data() {
		return {
			state,
			notices,
			noticeIdx: 0,
			animals: animals.slice(),
			keyword: '',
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
			// 有真实定位就显示到区县级（如 桂林市灵川县），还没定位完就显示占位文案
			if (this.state.city) return this.state.city
			return this.state.locState === 'locating' || this.state.locState === 'idle' ? '定位中…' : '桂林市'
		}
	},
	onShow() {
		this.loadAnimals()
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
.hero { background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 60rpx 28rpx 28rpx; border-radius: 0 0 36rpx 36rpx; }
.hero-top { display: flex; align-items: center; justify-content: space-between; }
.hero-loc { display: flex; align-items: center; gap: 8rpx; font-size: 24rpx; font-weight: 700; min-width: 0; flex: 1; padding: 6rpx 0; }
.loc-txt { line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.i-pin { width: 28rpx; height: 28rpx; flex: 0 0 auto; }
.hero-actions { display: flex; align-items: center; gap: 18rpx; flex: 0 0 auto; }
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
.loc-txt.loading { color: #8C8272; font-weight: 500; }
</style>
