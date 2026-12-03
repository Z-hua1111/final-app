<template>
	<view class="tabbar-wrap">
		<!-- 发布选择弹层 -->
		<view v-if="showPublish" class="mask" @click="showPublish = false"></view>
		<view v-if="showPublish" class="sheet">
			<view class="sh-head"><h3>快捷发布</h3><text class="close" @click="showPublish = false">×</text></view>
			<view class="sheet-p">选择一个发布入口，三类入口场景差异化</view>
			<view class="publish-grid">
				<view class="pub" @click="go('/pages/report/report?mode=quick')">
					<text class="pic">🚨</text><text class="pt">紧急上报</text><text class="pd">拍照定位，快速求助</text>
				</view>
				<view class="pub" @click="go('/pages/supplyForm/supplyForm')">
					<text class="pic">📦</text><text class="pt">物资互助</text><text class="pd">发布需求或捐赠</text>
				</view>
				<view class="pub" @click="go('/pages/report/report?mode=pin')">
					<text class="pic">🎯</text><text class="pt">定点上报</text><text class="pd">地图选点更精准</text>
				</view>
			</view>
		</view>

		<view class="tabbar">
			<view class="tab" :class="{ on: current === 'home' }" @click="switchTo('/pages/home/home', 'home')">
				<view class="ic" :style="icStyle('home')"></view><text class="tx">首页</text>
			</view>
			<view class="tab" :class="{ on: current === 'map' }" @click="switchTo('/pages/map/map', 'map')">
				<view class="ic" :style="icStyle('map')"></view><text class="tx">地图</text>
			</view>
			<view class="tab-mid" @click="showPublish = true"><text class="plus">＋</text></view>
			<view class="tab" :class="{ on: current === 'adopt' }" @click="switchTo('/pages/adopt/adopt', 'adopt')">
				<view class="ic" :style="icStyle('adopt')"></view><text class="tx">领养</text>
			</view>
			<view class="tab" :class="{ on: current === 'mine' }" @click="switchTo('/pages/mine/mine', 'mine')">
				<view class="ic" :style="icStyle('mine')"></view><text class="tx">我的</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'tabbar',
	data() {
		return {
			current: 'home',
			showPublish: false
		}
	},
	mounted() {
		this.syncCurrent()
	},
	methods: {
		icStyle(key) {
			// 选中用黄色实心图标，未选中用灰色描边图标
			const name = key + (this.current === key ? '-on' : '')
			return {
				backgroundImage: 'url("/static/tabbar/' + name + '.png")',
				backgroundSize: '100% 100%',
				backgroundRepeat: 'no-repeat'
			}
		},
		icon(key) {
			// 选中用黄色实心图标，未选中用灰色描边图标
			return '/static/tabbar/' + key + (this.current === key ? '-on' : '') + '.png'
		},
		syncCurrent() {
			const pages = getCurrentPages()
			const route = pages.length ? pages[pages.length - 1].route : ''
			const map = {
				'pages/home/home': 'home',
				'pages/map/map': 'map',
				'pages/adopt/adopt': 'adopt',
				'pages/mine/mine': 'mine'
			}
			this.current = map[route] || 'home'
		},
		switchTo(url, key) {
			this.current = key
			uni.switchTab({ url })
		},
		go(url) {
			this.showPublish = false
			uni.navigateTo({ url })
		}
	}
}
</script>

<style scoped>
.tabbar-wrap { position: fixed; left: 0; right: 0; bottom: 0; z-index: 100; }
.tabbar { display: flex; align-items: flex-end; height: 118rpx; background: #FFF;
	border-top: 1rpx solid var(--line); padding-bottom: 14rpx; }
.tab { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4rpx; height: 100rpx; }
.tab .ic { width: 46rpx; height: 46rpx; display: block; }
.tab .tx { font-size: 22rpx; color: var(--muted); }
.tab.on .tx { color: var(--y2); font-weight: 700; }
.tab-mid { width: 110rpx; display: flex; align-items: flex-start; justify-content: center; margin-top: -32rpx; }
.plus { width: 96rpx; height: 96rpx; border-radius: 50%; background: var(--y); color: #3A2E10;
	font-size: 60rpx; font-weight: 300; line-height: 88rpx; text-align: center;
	box-shadow: 0 8rpx 20rpx rgba(255,179,0,.4); }
.mask { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 101; }
.sheet { position: fixed; left: 0; right: 0; bottom: 0; background: #FFF; border-radius: 28rpx 28rpx 0 0;
	padding: 28rpx; z-index: 102; }
.sh-head { display: flex; align-items: center; justify-content: space-between; }
.sh-head h3 { font-size: 30rpx; margin: 0; }
.close { font-size: 44rpx; color: var(--muted); line-height: 1; }
.sheet-p { font-size: 24rpx; color: var(--muted); margin: 14rpx 0 22rpx; }
.publish-grid { display: flex; gap: 16rpx; }
.pub { flex: 1; background: var(--y-soft); border-radius: 18rpx; padding: 24rpx 16rpx; text-align: center; }
.pic { font-size: 52rpx; display: block; }
.pt { display: block; font-size: 26rpx; font-weight: 700; margin-top: 10rpx; }
.pd { display: block; font-size: 20rpx; color: var(--muted); margin-top: 6rpx; line-height: 1.4; }
</style>
