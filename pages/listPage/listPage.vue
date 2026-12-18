<template>
	<view class="page">
		<view class="pad"><h2 class="title">{{ title }}</h2></view>
		<view v-for="a in list" :key="a.id" class="card arch" @click="open(a)">
			<view class="thumb" :style="{ background: a.bg }">
				<image v-if="a.cover" class="thumb-img" :src="a.cover" mode="aspectFill"></image>
				<text v-else>{{ a.emoji }}</text>
			</view>
			<view class="grow"><b>{{ a.name }}</b><view class="muted">{{ a.desc }}</view></view>
			<text class="arrow">›</text>
		</view>
		<view v-if="list.length === 0" class="empty muted">{{ emptyText }}</view>
		<view style="height:120rpx"></view>
	</view>
</template>
<script>
import { state, animals, toast } from '@/store/index.js'
import { fetchMyReports, fetchMyApplications, fetchAnimals } from '@/utils/api.js'
import { relTime } from '@/utils/adapt.js'
export default {
	data() {
		return { state, type: 'report', reports: [], applications: [], loading: false }
	},
	computed: {
		title() {
			return { report: '我的上报', fav: '我的收藏', archive: '我的档案', apply: '我的申请' }[this.type] || '列表'
		},
		list() {
			if (this.type === 'fav') {
				// 只显示当前用户收藏的动物
				return animals.filter(a => this.state.fav.includes(a.id))
			}
			if (this.type === 'report') {
				return this.reports
			}
			if (this.type === 'apply') {
				return this.applications
			}
			// 档案列表还没接接口，先留空，避免展示无关数据
			return []
		},
		emptyText() {
			if (this.type === 'fav') return this.state.loggedIn ? '还没有收藏，去详情页点个爱心吧' : '登录后可以查看你的收藏'
			if (this.type === 'report') {
				if (!this.state.loggedIn) return '登录后可以查看你上报的点位'
				return this.loading ? '加载中…' : '还没上报过，去「一键上报」试试'
			}
			if (this.type === 'apply') {
				if (!this.state.loggedIn) return '登录后可以查看你的领养申请'
				return this.loading ? '加载中…' : '还没有提交过领养申请'
			}
			return '该列表尚未接入后端，后续补充'
		}
	},
	onLoad(o) {
		this.type = (o && o.type) || 'report'
	},
	onShow() {
		// 从详情页取消收藏、或刚上报完回来，列表都要跟着变
		if (this.type === 'report') this.loadReports()
		if (this.type === 'apply') this.loadApplications()
		this.$forceUpdate && this.$forceUpdate()
	},
	methods: {
		async loadReports() {
			if (!this.state.loggedIn || !this.state.user) {
				this.reports = []
				return
			}
			this.loading = true
			try {
				this.reports = await fetchMyReports(this.state.user.id)
			} catch (e) {
				this.reports = []
				toast('上报记录加载失败')
			} finally {
				this.loading = false
			}
		},
		async loadApplications() {
			if (!this.state.loggedIn || !this.state.user) {
				this.applications = []
				return
			}
			this.loading = true
			try {
				const apps = await fetchMyApplications(this.state.user.id)
				try {
					const animalList = await fetchAnimals()
					if (animalList && animalList.length) animals.splice(0, animals.length, ...animalList)
				} catch (e) {
					console.warn('[我的申请] 动物列表读取失败：', e && e.message)
				}
				this.applications = (apps || []).map(app => {
					const animal = this.animalForApp(app) || {}
					return {
						id: 'apply-' + app.id,
						animalId: app.animalId,
						cover: animal.cover || '',
						bg: animal.bg || '#FFF4D6',
						emoji: animal.emoji || '🐾',
						name: app.animalName || animal.name || ('小动物 #' + app.animalId),
						desc: this.applicationStatusText(app.status) + ' · ' + relTime(app.createTime) + (app.remark ? ' · ' + app.remark : '')
					}
				})
			} catch (e) {
				this.applications = []
				toast('申请记录加载失败')
			} finally {
				this.loading = false
			}
		},
		animalForApp(app) {
			return animals.find(a => a.id === 'a' + app.animalId)
		},
		applicationAnimalName(app) {
			const animal = this.animalForApp(app)
			if (app.animalName) return app.animalName
			return animal ? animal.name : ('小动物 #' + app.animalId)
		},
		applicationStatusText(status) {
			return { 0: '待审核', 1: '已通过', 2: '已拒绝' }[status] || '未知状态'
		},
		open(a) {
			if (this.type === 'apply' && a.animalId) {
				uni.navigateTo({ url: '/pages/animal/animal?id=a' + a.animalId })
				return
			}
			if (a.isReport) {
				toast('这条已在地图上标注：' + a.name)
				return
			}
			uni.navigateTo({ url: '/pages/animal/animal?id=' + a.id })
		}
	}
}
</script>
<style scoped>
.title { font-size: 32rpx; margin: 0; }
.arch { display: flex; align-items: center; gap: 20rpx; }
.thumb { width: 100rpx; height: 100rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 52rpx; flex: 0 0 auto; overflow: hidden; }
.thumb-img { width: 100%; height: 100%; }
.muted { font-size: 23rpx; margin-top: 6rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.arrow { color: var(--muted); font-size: 36rpx; }
.empty { text-align: center; padding: 80rpx 40rpx; }
</style>
