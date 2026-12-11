<template>
	<view class="page">
		<view class="card photo-card">
			<view class="photo-swipe" :style="{ background: a.bg }">
				<image v-if="a.cover" class="big-photo" :src="a.cover" mode="aspectFill"></image>
				<text v-else class="big-emoji">{{ photos[photoIdx] }}</text>
				<block v-if="!a.cover">
					<text class="idx">{{ photoIdx + 1 }} / {{ photos.length }}</text>
					<text class="nav prev" @click="photoIdx = (photoIdx + photos.length - 1) % photos.length">‹</text>
					<text class="nav next" @click="photoIdx = (photoIdx + 1) % photos.length">›</text>
				</block>
			</view>
			<view class="info">
				<view class="row">
					<h2>{{ a.name }}</h2>
					<text class="tag y">{{ a.type }}</text>
					<view class="grow"></view>
					<status-tag :status="a.status" />
				</view>
				<view class="muted meta">{{ a.age }} · {{ a.gender }} · {{ a.fur }} · {{ a.temper }}</view>
				<view class="desc">{{ a.desc }}</view>
				<view class="muted">📍 {{ a.loc }}　👤 {{ a.finder }}　🏢 {{ a.org }}</view>
			</view>
		</view>

		<view class="sec-h"><h2>📋 救助时间线</h2><text class="more">{{ a.timeline.length }} 条记录</text></view>
		<view class="card timeline">
			<view v-for="(t, i) in a.timeline" :key="i" class="tl-item">
				<view class="tl-dot"></view>
				<view class="grow">
					<view class="row"><b>{{ t.t }}</b><text class="muted">{{ t.d }}</text></view>
					<view class="muted tx">{{ t.x }}</view>
				</view>
			</view>
		</view>

		<view class="bottom-bar">
			<view class="fav" :class="{ on: isFav }" @click="toggleFav">
				<view class="fav-ic" v-html="isFav ? HEART_ON : HEART_OFF"></view>
				<text>{{ isFav ? '已收藏' : '收藏' }}</text>
			</view>
			<button class="btn y" @click="primaryAction">{{ primaryText }}</button>
		</view>
		<view style="height:120rpx"></view>
	</view>
</template>

<script>
import { state, findAnimal, toast } from '@/store/index.js'
import { addFavorite, removeFavorite } from '@/utils/api.js'
const HEART_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" style="stroke:#958B79;fill:none;stroke-width:2;stroke-linejoin:round"><path d="M12 21s-8-4.8-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 11c0 5.2-8 10-8 10z"/></svg>'
const HEART_ON = '<svg viewBox="0 0 24 24" width="20" height="20" style="stroke:#E8604C;fill:#E8604C;stroke-width:2;stroke-linejoin:round"><path d="M12 21s-8-4.8-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 11c0 5.2-8 10-8 10z"/></svg>'
export default {
	data() {
		return { state, a: {}, photoIdx: 0, photos: ['🐱', '🐾', '🩹', '📋'], HEART_OFF, HEART_ON }
	},
	onLoad(options) {
		this.a = findAnimal(options.id)
	},
	computed: {
		isFav() { return this.state.fav.includes(this.a.id) },
		primaryText() {
			return { guest: '申请领养', volunteer: '更新救助记录', org: '编辑档案', admin: '管理员只读' }[this.state.role]
		}
	},
	methods: {
		toast,
		async toggleFav() {
			if (!this.state.loggedIn || !this.state.user) {
				toast('请先登录再收藏')
				uni.navigateTo({ url: '/pages/login/login' })
				return
			}
			const i = this.state.fav.indexOf(this.a.id)
			try {
				if (i >= 0) {
					await removeFavorite(this.state.user.id, this.a.id)
					this.state.fav.splice(i, 1)
					toast('已取消收藏')
				} else {
					await addFavorite(this.state.user.id, this.a.id)
					this.state.fav.push(this.a.id)
					toast('已收藏')
				}
			} catch (e) {
				toast('操作失败：' + (e.message || '未知错误'))
			}
		},
		primaryAction() {
			if (this.state.role === 'guest') {
				// 没登录先去登录，登录后回到这里再申请
				if (!this.state.loggedIn) {
					toast('请先登录')
					uni.navigateTo({ url: '/pages/login/login' })
					return
				}
				uni.navigateTo({ url: '/pages/quiz/quiz?id=' + this.a.id })
			} else {
				toast(this.primaryText + '：功能待接入')
			}
		}
	}
}
</script>

<style scoped>
.photo-card { padding: 0; overflow: hidden; }
.photo-swipe { height: 420rpx; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.big-emoji { font-size: 180rpx; }
.big-photo { width: 100%; height: 100%; }
.idx { position: absolute; right: 20rpx; bottom: 20rpx; background: rgba(0,0,0,.4); color: #FFF; font-size: 22rpx; padding: 6rpx 16rpx; border-radius: 999rpx; }
.nav { position: absolute; top: 50%; transform: translateY(-50%); width: 56rpx; height: 56rpx; line-height: 52rpx; text-align: center; background: rgba(255,255,255,.8); border-radius: 50%; font-size: 36rpx; }
.prev { left: 16rpx; } .next { right: 16rpx; }
.info { padding: 24rpx; }
h2 { font-size: 36rpx; margin: 0; }
.meta { margin-top: 12rpx; }
.desc { font-size: 26rpx; line-height: 1.7; margin: 16rpx 0; }
.timeline { padding: 20rpx 24rpx; }
.tl-item { display: flex; gap: 20rpx; position: relative; padding-left: 4rpx; padding-bottom: 28rpx; }
.tl-item:not(:last-child)::before { content: ''; position: absolute; left: 9rpx; top: 24rpx; bottom: 0; width: 2rpx; background: var(--y-line); }
.tl-dot { width: 20rpx; height: 20rpx; border-radius: 50%; background: var(--y); margin-top: 8rpx; flex: 0 0 auto; z-index: 2; }
.tx { font-size: 24rpx; line-height: 1.6; margin-top: 6rpx; }
.bottom-bar { position: fixed; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 20rpx; padding: 16rpx 28rpx; background: #FFF; border-top: 1rpx solid var(--line); z-index: 50; }
.fav { font-size: 26rpx; color: #958B79; white-space: nowrap; display: flex; align-items: center; gap: 8rpx; }
.fav-ic { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; }
.bottom-bar .btn { flex: 1; }
</style>
