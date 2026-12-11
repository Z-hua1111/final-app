<template>
	<view class="page home">
		<!-- 顶部区域 -->
		<view class="hero">
			<view class="hero-top">
				<view class="hero-loc" @click="chooseCity">📍 {{ state.city }} ▾</view>
				<view class="bell" @click="go('/pages/messages/messages')">🔔<i></i></view>
			</view>
			<h2 class="hello">你好，星友 👋</h2>
			<p class="sub">今天附近也有毛孩子需要帮助</p>
			<view class="search">
				<text>🔍</text>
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

		<!-- 公告轮播 -->
		<view class="carousel" @click="nextNotice">
			<text class="tag y">公告 {{ state.noticeIdx + 1 }}/{{ notices.length }}</text>
			<view class="ct">{{ notice.t }}</view>
			<view class="cd">{{ notice.d }}</view>
			<view class="dots"><i v-for="(n, i) in notices" :key="i" :class="{ on: i === state.noticeIdx }"></i></view>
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
import { state, animals, notices } from '@/store/index.js'
import { fetchAnimals } from '@/utils/api.js'
export default {
	data() {
		return {
			state,
			notices,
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
		notice() { return this.notices[this.state.noticeIdx] },
		urgent() { return [this.animals[1], this.animals[0]] },
		adoptable() { return this.animals.filter(a => a.status === '待领养') }
	},
	onShow() {
		this.loadAnimals()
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
		go(url) { uni.navigateTo({ url }) },
		switchTo(url) { uni.switchTab({ url }) },
		nextNotice() { this.state.noticeIdx = (this.state.noticeIdx + 1) % this.notices.length },
		chooseCity() { uni.showActionSheet({ itemList: ['杭州市滨江区', '杭州市西湖区', '杭州市拱墅区'], success: (e) => { this.state.city = ['杭州市滨江区', '杭州市西湖区', '杭州市拱墅区'][e.tapIndex] } }) },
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
.hero-loc { font-size: 24rpx; font-weight: 700; }
.bell { font-size: 36rpx; position: relative; }
.bell i { position: absolute; right: -4rpx; top: 0; width: 14rpx; height: 14rpx; background: var(--red); border-radius: 50%; }
.hello { font-size: 40rpx; margin: 24rpx 0 6rpx; }
.sub { font-size: 24rpx; color: #8C8272; margin: 0 0 24rpx; }
.search { display: flex; align-items: center; gap: 12rpx; background: #FFF; border-radius: 999rpx; padding: 12rpx 16rpx 12rpx 24rpx; }
.search input { flex: 1; font-size: 26rpx; }
.ph { color: #B9B0A0; }
.quick { display: flex; gap: 12rpx; margin: 24rpx 28rpx 0; background: #FFF; border-radius: 24rpx; padding: 24rpx 12rpx; box-shadow: var(--shadow); }
.q { flex: 1; background: transparent; border-radius: 18rpx; padding: 12rpx 8rpx; text-align: center; box-shadow: none; }
.q .chip { display: flex; width: 76rpx; height: 76rpx; border-radius: 22rpx; align-items: center; justify-content: center; margin: 0 auto 4rpx; background: transparent; }
.q .chip-img { width: 76rpx; height: 76rpx; border-radius: 22rpx; }
.q span { display: block; font-size: 22rpx; margin-top: 8rpx; }
.carousel { margin: 24rpx 28rpx 0; background: var(--y-soft); border: 1rpx solid var(--y-line); border-radius: 18rpx; padding: 20rpx 24rpx; }
.ct { font-size: 26rpx; font-weight: 700; margin-top: 12rpx; }
.cd { font-size: 22rpx; color: #8C8272; margin-top: 6rpx; line-height: 1.5; }
.dots { display: flex; gap: 8rpx; margin-top: 14rpx; }
.dots i { width: 12rpx; height: 12rpx; border-radius: 50%; background: #E7C878; }
.dots i.on { background: var(--y2); width: 28rpx; border-radius: 6rpx; }
.hscroll { white-space: nowrap; padding: 0 28rpx; }
.hcard { display: inline-flex; width: 560rpx; gap: 16rpx; background: #FFF; border-radius: 18rpx; padding: 16rpx; margin-right: 16rpx; box-shadow: var(--shadow); white-space: normal; vertical-align: top; }
.thumb { width: 150rpx; height: 150rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 76rpx; flex: 0 0 auto; overflow: hidden; }
.thumb-img { width: 100%; height: 100%; border-radius: 14rpx; }
.hname { font-size: 26rpx; font-weight: 700; }
.clip { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; margin: 0 28rpx; }
</style>
