<template>
	<view class="page admin">
		<view class="admin-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
			<text class="admin-nav-title">平台管理</text>
			<text class="logout-link" @click="out">退出</text>
		</view>
		<view class="tabs">
			<text v-for="t in tabs" :key="t.k" class="tab" :class="{ on: tab === t.k }" @click="switchTab(t.k)">{{ t.t }}</text>
		</view>

		<block v-if="tab === 'more'">
			<view class="card more-card" @click="switchTab('user')">
				<view class="grow"><b>用户管理</b><view class="muted">查看平台用户与角色状态</view></view>
				<text class="arrow">›</text>
			</view>
			<view class="card more-card" @click="switchTab('content')">
				<view class="grow"><b>内容管理</b><view class="muted">查看已发布科普内容</view></view>
				<text class="arrow">›</text>
			</view>
			<view class="card more-card" @click="switchTab('log')">
				<view class="grow"><b>操作日志</b><view class="muted">查看审核、下架与角色调整记录</view></view>
				<text class="arrow">›</text>
			</view>
		</block>

		<block v-if="tab === 'data'">
			<view class="overview-stats">
				<view class="overview-stat" hover-class="stat-press" @tap="switchTab('audit')">
					<b>{{ pendingList.length }}</b>
					<span>待建档上报</span>
				</view>
				<view class="overview-stat" hover-class="stat-press" @tap="goArchives">
					<b>{{ stats.animals }}</b>
					<span>在册动物</span>
				</view>
				<view class="overview-stat" hover-class="stat-press" @tap="goMap">
					<b>{{ stats.points }}</b>
					<span>地图点位</span>
				</view>
			</view>

			<view class="card alert" @click="switchTab('audit')">
				<view class="grow">
					<b>{{ pendingList.length }} 条上报还没建档</b>
					<view class="muted">建档后地图点位就能点进档案页</view>
				</view>
				<text class="alert-link">去处理 ›</text>
			</view>

			<view class="sec">最近上报</view>
			<view v-if="recentList.length === 0" class="card muted">最近还没有新的上报。</view>
			<view v-for="p in recentList" :key="p.id" class="card recent-card">
				<view class="row">
					<view class="report-icon"><image :src="reportIcon(p)" mode="aspectFit"></image></view>
					<view class="grow">
						<b>{{ p.title }}</b>
						<view class="muted">{{ p.desc }}</view>
					</view>
					<text class="recent-time">{{ timeText(p.time) }}</text>
				</view>
			</view>
		</block>

		<block v-if="tab === 'user'">
			<view class="card" v-for="u in users" :key="u.id">
				<view class="row"><view class="avatar">{{ u.nick.slice(0,1) }}</view><view class="grow"><b>{{ u.nick }}</b><view class="muted">{{ u.phone }} · {{ u.role }}</view></view><text class="tag b">正常</text></view>
			</view>
		</block>

		<block v-if="tab === 'audit'">
			<view class="sec">待建档上报（{{ pendingList.length }}）</view>
			<view v-if="pendingList.length === 0" class="card muted">没有待处理的上报。新上报会出现在这里。</view>
			<view v-for="p in pendingList" :key="p.id" class="card">
				<view class="row">
					<view class="report-icon"><image :src="reportIcon(p)" mode="aspectFit"></image></view>
					<view class="grow">
						<b>{{ p.title }}</b>
						<view class="muted">{{ p.desc }}</view>
						<view class="meta">
							<text class="tag y">{{ p.type }}</text>
							<text class="muted2">{{ p.contact }}</text>
						</view>
					</view>
				</view>
				<view class="btns">
					<text class="btn ghost" @click="reject(p)">驳回</text>
					<text class="btn ghost" @click="openPick(p)">关联已有</text>
					<text class="btn y" @click="openCreate(p)">建档</text>
				</view>
			</view>

			<view class="sec" v-if="doneList.length">已建档上报（{{ doneList.length }}）</view>
			<view v-for="p in doneList" :key="p.id" class="card done">
				<view class="row">
					<view class="report-icon"><image :src="reportIcon(p)" mode="aspectFit"></image></view>
					<view class="grow">
						<b>{{ p.title }}</b>
						<view class="muted">已关联档案 · {{ animalName(p) }}</view>
					</view>
					<text class="tag g">完成</text>
				</view>
			</view>
		</block>

		<block v-if="tab === 'content'">
			<view class="card" v-for="c in contents" :key="c.id">
				<view class="row"><view class="avatar">{{ c.ic }}</view><view class="grow"><b>{{ c.title }}</b><view class="muted">{{ c.desc }}</view></view><text class="tag g">已发布</text></view>
				<view class="btns"><text class="btn ghost" @click="offline(c)">下架</text></view>
			</view>
		</block>

		<block v-if="tab === 'service'">
			<view class="sec">用户咨询会话 · 客服身份 999</view>
			<view v-if="serviceList.length === 0" class="card muted">还没有用户咨询。用户登录后点「我的 → 在线消息 → 星栖客服」发消息，这里会实时出现。</view>
			<view v-for="c in serviceList" :key="c.peerId" class="card svc-card" @click="openServiceChat(c)">
				<view class="row">
					<view class="avatar">{{ (c.peerName || '用').slice(0,1) }}</view>
					<view class="grow"><b>{{ c.peerName }}</b><view class="muted">{{ c.lastContent }}</view></view>
					<view v-if="c.unread > 0" class="badge">{{ c.unread }}</view>
				</view>
			</view>
		</block>

		<block v-if="tab === 'log'">
			<view class="card" v-for="l in logs" :key="l.id">
				<b>{{ l.t }}</b><view class="muted">{{ l.d }} · {{ l.time }}</view>
			</view>
		</block>

		<view style="height:60rpx"></view>

		<!-- 建档抽屉 -->
		<view v-if="showCreate" class="mask" @click="showCreate = false"></view>
		<view v-if="showCreate" class="sheet">
			<view class="sheet-h">
				<b>为这条上报建档案</b>
				<text class="close" @click="showCreate = false">×</text>
			</view>
			<view class="from-line">来源上报：{{ current && current.title }} · {{ current && current.type }}</view>

			<view class="field">
				<text class="lab">名字</text>
				<input class="ipt" v-model="form.name" placeholder="如：小橘" />
			</view>
			<view class="field">
				<text class="lab">物种</text>
				<view class="chips">
					<text v-for="s in speciesList" :key="s" class="chip" :class="{ on: form.species === s }" @click="form.species = s">{{ s }}</text>
				</view>
			</view>
			<view class="field">
				<text class="lab">状态</text>
				<view class="chips">
					<text v-for="s in statusList" :key="s.v" class="chip" :class="{ on: form.status === s.v }" @click="form.status = s.v">{{ s.t }}</text>
				</view>
			</view>
			<view class="field">
				<text class="lab">所在位置</text>
				<input class="ipt" v-model="form.loc" placeholder="如：叠彩区 七星路" />
			</view>
			<view class="field">
				<text class="lab">发现人</text>
				<input class="ipt" v-model="form.finder" placeholder="上报人昵称" />
			</view>
			<view class="field col">
				<text class="lab">简介</text>
				<textarea class="ta" v-model="form.intro" placeholder="现场情况、伤情、后续处理" />
			</view>
			<view class="sheet-foot">
				<text class="btn y block primary" @click="save">{{ saving ? '保存中…' : '完成建档' }}</text>
				<view class="foot-tip">保存后会自动创建动物档案，并把这条上报关联到新档案</view>
			</view>
		</view>

		<!-- 关联已有档案 -->
		<view v-if="showPick" class="mask" @click="showPick = false"></view>
		<view v-if="showPick" class="sheet">
			<view class="sheet-h">
				<b>选择已有档案</b>
				<text class="close" @click="showPick = false">×</text>
			</view>
			<view class="from-line">关联后点这条上报，会直接打开选中动物的档案页</view>
			<view v-for="a in animalsList" :key="a.id" class="pick-row" @click="pickAnimal(a)">
				<view class="avatar">{{ a.emoji }}</view>
				<view class="grow"><b>{{ a.name }}</b><view class="muted">{{ a.type }} · {{ a.status }} · {{ a.loc }}</view></view>
				<text class="arrow">›</text>
			</view>
		</view>
	</view>
</template>

<script>
import { toast, logout } from '@/store/index.js'
import { conversations, onChatMessage, SERVICE_ID } from '@/utils/chat.js'
import { relTime } from '@/utils/adapt.js'
import { fetchReportedPoints, fetchAnimals, fetchPoints, createAnimal, bindPointAnimal, removePoint } from '@/utils/api.js'
export default {
	onLoad(options) {
		this.statusBarHeight = (uni.getSystemInfoSync() && uni.getSystemInfoSync().statusBarHeight) || 0
		if (options && options.tab) this.tab = options.tab
	},
	onShow() {
		if (this.tab === 'service') this.loadService()
		this.loadAudit()
		this.off = onChatMessage(() => { if (this.tab === 'service') this.loadService() })
	},
	onHide() { if (this.off) { this.off(); this.off = null } },
	onUnload() { if (this.off) { this.off(); this.off = null } },
	data() {
		return {
			statusBarHeight: 0,
			tab: 'data',
			tabs: [{k:'data',t:'概览'},{k:'audit',t:'审核'},{k:'service',t:'客服'},{k:'more',t:'更多'}],
			serviceList: [],
			off: null,
			stats: { animals: 0, points: 0, pending: 0, linked: 0 },
			reported: [],
			animalsList: [],
			showCreate: false,
			showPick: false,
			current: null,
			saving: false,
			speciesList: ['猫', '狗', '其他'],
			statusList: [{ v: 0, t: '待领养' }, { v: 1, t: '医疗中' }, { v: 2, t: 'TNR完成' }, { v: 3, t: '放归' }, { v: 4, t: '已领养' }],
			form: { name: '', species: '猫', status: 0, loc: '', finder: '', intro: '' },
			users: [
				{ id: 1, nick: '演示用户', phone: '138****0001', role: '普通用户' },
				{ id: 2, nick: '星栖社区救助站', phone: '138****0002', role: '救助站' },
				{ id: 3, nick: '志愿者 阿琳', phone: '139****2210', role: '志愿者' }
			],
			contents: [
				{ id: 1, ic: '📚', title: '盲目投喂的公共危害', desc: '科普文章 · 已发布' },
				{ id: 2, ic: '🎓', title: '科学投喂 5 步法', desc: '科普课堂 · 已发布' },
				{ id: 3, ic: '✂️', title: 'TNR 完整流程', desc: '科普课堂 · 已发布' }
			],
			logs: [
				{ id: 1, t: '审核通过', d: '领养申请 #3 · 小橘', time: '10 分钟前' },
				{ id: 2, t: '内容下架', d: '科普文章 #8', time: '2 小时前' },
				{ id: 3, t: '角色调整', d: '用户 #12 设为志愿者', time: '昨天' }
			]
		}
	},
	computed: {
		pendingList() {
			return this.reported.filter(p => !p.animalId)
		},
		doneList() {
			return this.reported.filter(p => p.animalId)
		},
		recentList() {
			return this.reported.slice(0, 3)
		}
	},
	methods: {
		async loadAudit() {
			try {
				const [reports, animals, points] = await Promise.all([fetchReportedPoints(), fetchAnimals(), fetchPoints()])
				this.reported = reports
				this.animalsList = animals
				this.stats = {
					animals: animals.length,
					points: points.length,
					pending: reports.filter(p => !p.animalId).length,
					linked: reports.filter(p => p.animalId).length
				}
			} catch (e) {
				console.warn('[管理台] 读取上报失败：', e.message)
				toast('读取上报失败，检查后端是否启动')
			}
		},
		animalName(p) {
			const a = this.animalsList.find(x => x.id === p.animal)
			return a ? a.name : '#' + p.animalId
		},
		openCreate(p) {
			this.current = p
			const guess = ['猫', '狗'].includes(String(p.title).split(' · ')[0]) ? String(p.title).split(' · ')[0] : '其他'
			this.form = {
				name: '',
				species: guess,
				status: 0,
				loc: p.contact ? '' : '',
				finder: p.contact && p.contact.indexOf('匿名') < 0 ? p.contact : '',
				intro: p.desc || ''
			}
			this.showCreate = true
		},
		async save() {
			if (!this.form.name.trim()) {
				toast('先给这只动物起个名字')
				return
			}
			if (this.saving) return
			this.saving = true
			try {
				const animal = await createAnimal({
					name: this.form.name.trim(),
					species: this.form.species,
					status: this.form.status,
					loc: this.form.loc.trim(),
					finder: this.form.finder.trim(),
					intro: this.form.intro.trim(),
					found: this.today()
				})
				await bindPointAnimal(this.current.rawId, animal.id)
				this.showCreate = false
				toast('建档成功，已挂到这条上报上')
				await this.loadAudit()
			} catch (e) {
				toast('保存失败：' + (e.message || '未知错误'))
			} finally {
				this.saving = false
			}
		},
		openPick(p) {
			this.current = p
			this.showPick = true
		},
		async pickAnimal(a) {
			try {
				await bindPointAnimal(this.current.rawId, a.id)
				this.showPick = false
				toast('已关联到「' + a.name + '」')
				await this.loadAudit()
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
						await this.loadAudit()
					} catch (e) {
						toast('驳回失败：' + (e.message || '未知错误'))
					}
				}
			})
		},
		today() {
			const d = new Date()
			const m = ('0' + (d.getMonth() + 1)).slice(-2)
			const day = ('0' + d.getDate()).slice(-2)
			return d.getFullYear() + '-' + m + '-' + day
		},
		loadService() {
			conversations(SERVICE_ID).then(rows => { this.serviceList = rows || [] }).catch(() => { this.serviceList = [] })
		},
		switchTab(k) {
			this.tab = k
			if (k === 'service') this.loadService()
			if (k === 'audit' || k === 'data') this.loadAudit()
		},
		timeText(t) {
			return relTime(t)
		},
		reportIcon(p) {
			const text = `${p.title || ''} ${p.type || ''}`
			if (/紧急|求助|受伤|医疗|报警/.test(text)) return '/static/icons/warning.svg'
			if (/投喂|观察|点位|TNR/.test(text)) return '/static/icons/eye.svg'
			return '/static/icons/map-paw.svg'
		},
		goArchives() {
			uni.navigateTo({
				url: '/pages/archives/archives',
				fail: (e) => toast('档案页打开失败：' + (e && e.errMsg || '未知错误'))
			})
		},
		goMap() {
			uni.navigateTo({
				url: '/pages/adminMap/adminMap',
				fail: (e) => toast('管理员地图打开失败：' + (e && e.errMsg || '未知错误'))
			})
		},
		openServiceChat(c) {
			uni.navigateTo({ url: '/pages/chat/chat?peerId=' + c.peerId + '&peerName=' + encodeURIComponent(c.peerName || '用户') + '&kind=service' })
		},
		offline(c) { toast('已下架：' + c.title) },
		out() {
			logout()
			uni.reLaunch({ url: '/pages/login/login' })
		}
	}
}
</script>

<style scoped>
.admin { min-height: 100vh; background: #FAF8F3; padding-bottom: 30rpx; }
.admin-nav { display: flex; align-items: center; justify-content: space-between; background: #FFF6DF; padding: 20rpx 28rpx; }
.admin-nav-title { font-size: 32rpx; font-weight: 700; color: #3B2A12; }
.logout-link { font-size: 24rpx; line-height: 1; color: #3B2A12; background: transparent; padding: 8rpx 0; }
.tabs { display: flex; gap: 10rpx; margin: 24rpx 28rpx 10rpx; flex-wrap: wrap; }
.tab { font-size: 24rpx; padding: 12rpx 24rpx; border-radius: 999rpx; background: #fff; border: 1rpx solid #EFE8DA; color: #958B79; }
.tab.on { background: var(--y2); border-color: var(--y2); color: #fff; font-weight: 400; }
.sec { font-size: 26rpx; font-weight: 700; margin: 20rpx 28rpx 12rpx; }
.report-icon { width: 64rpx; height: 64rpx; border-radius: 50%; background: var(--y-soft); display: flex; align-items: center; justify-content: center; flex: 0 0 auto; overflow: hidden; }
.report-icon image { width: 36rpx !important; height: 36rpx !important; display: block; }
.overview-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12rpx; margin: 0 28rpx; }
.overview-stat { background: #fff; border: 1rpx solid var(--line); border-radius: 20rpx; padding: 22rpx 12rpx; min-height: 150rpx; cursor: pointer; box-sizing: border-box; }
.stat-press { opacity: .82; transform: scale(.98); }
.overview-stat b { display: block; font-size: 52rpx; font-weight: 800; line-height: 1.1; color: var(--text); }
.overview-stat span { display: block; font-size: 22rpx; color: var(--muted); margin-top: 10rpx; line-height: 1.5; }
.card { background: #fff; border: 1rpx solid #EFE8DA; border-radius: 18rpx; margin: 14rpx 28rpx; padding: 20rpx; box-shadow: 0 4px 16px rgba(120,90,20,.07); }
.card.done { opacity: .82; }
.alert { display: flex; align-items: center; gap: 16rpx; cursor: pointer; }
.alert b { font-size: 26rpx; font-weight: 700; color: #3B2A12; }
.more-card { display: flex; align-items: center; gap: 16rpx; }
.admin .tag.y { background: #fff; border: 1rpx solid var(--line); color: var(--muted); }
.alert-link { flex: 0 0 auto; font-size: 24rpx; font-weight: 700; color: #8A5F00; background: #FFF6DF; border-radius: 999rpx; padding: 12rpx 22rpx; }
.recent-card { padding: 18rpx 20rpx; }
.recent-time { flex: 0 0 auto; font-size: 22rpx; color: #958B79; }
.row { display: flex; align-items: center; gap: 16rpx; }
.grow { flex: 1; min-width: 0; }
.avatar { width: 64rpx; height: 64rpx; border-radius: 20rpx; background: #FFF6DF; display: flex; align-items: center; justify-content: center; font-size: 30rpx; flex: 0 0 auto; }
.muted { font-size: 22rpx; color: #958B79; margin-top: 6rpx; }
.muted2 { font-size: 20rpx; color: #A99F8C; }
.meta { display: flex; align-items: center; gap: 12rpx; margin-top: 8rpx; }
.btns { display: flex; gap: 12rpx; margin-top: 16rpx; justify-content: flex-end; }
.btn { font-size: 24rpx; padding: 12rpx 22rpx; border-radius: 12rpx; text-align: center; }
.btn.y { background: #fff; color: var(--y2); border: 1rpx solid var(--y-line); font-weight: 400; }
.btn.ghost { background: #fff; color: #8A7B5C; border: 1rpx solid var(--line); }
.svc-card { cursor: pointer; }
.badge { min-width: 36rpx; height: 36rpx; padding: 0 8rpx; border-radius: 999rpx; background: #E8604C; color: #fff; font-size: 20rpx; display: flex; align-items: center; justify-content: center; }
.block { width: 100%; display: block; }
.pad { margin: 24rpx 28rpx; }
.arrow { color: #C9C0AF; font-size: 30rpx; }
/* 抽屉 */
.mask { position: fixed; inset: 0; background: rgba(51,46,38,.42); z-index: 20; }
.sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; background: #fff; border-radius: 28rpx 28rpx 0 0; padding: 26rpx 28rpx 36rpx; max-height: 82vh; overflow-y: auto; }
.sheet-foot { position: sticky; bottom: 0; background: #fff; padding-top: 18rpx; }
.sheet-foot .btn.primary { background: var(--y2); color: #fff; border-color: var(--y2); font-weight: 600; }
.foot-tip { text-align: center; font-size: 21rpx; color: var(--muted); margin-top: 10rpx; }
.sheet-h { display: flex; align-items: center; justify-content: space-between; font-size: 30rpx; }
.close { font-size: 40rpx; color: #B9AF9B; line-height: 1; padding: 0 8rpx; }
.from-line { font-size: 22rpx; color: #958B79; background: #FAF8F3; border-radius: 12rpx; padding: 14rpx 16rpx; margin: 16rpx 0 20rpx; }
.field { display: flex; align-items: center; gap: 16rpx; margin-bottom: 18rpx; }
.field.col { display: block; }
.lab { width: 120rpx; flex: 0 0 auto; font-size: 24rpx; color: #7A7266; margin-bottom: 6rpx; }
.ipt { flex: 1; min-width: 0; height: 68rpx; background: #FAF8F3; border: 1rpx solid #EFE8DA; border-radius: 12rpx; padding: 0 20rpx; font-size: 24rpx; }
.chips { display: flex; flex-wrap: wrap; gap: 12rpx; flex: 1; }
.chip { font-size: 22rpx; padding: 10rpx 22rpx; border-radius: 999rpx; border: 1rpx solid #EFE8DA; color: #7A7266; background: #FDFBF6; }
.chip.on { background: #fff; border-color: var(--y2); color: var(--y2); font-weight: 400; }
.ta { width: 100%; height: 150rpx; background: #FAF8F3; border: 1rpx solid #EFE8DA; border-radius: 12rpx; padding: 16rpx 20rpx; font-size: 24rpx; margin-top: 10rpx; }
.pick-row { display: flex; align-items: center; gap: 16rpx; padding: 18rpx 0; border-bottom: 1rpx solid #F4EEE2; }
.pick-row:last-child { border-bottom: none; }
</style>