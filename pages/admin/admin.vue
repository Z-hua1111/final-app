<template>
	<view class="page admin">
		<view class="hero">
			<view class="row">
				<view class="logo">⚙️</view>
				<view class="grow">
					<h2>星栖 · 平台管理</h2>
					<view class="sub">管理员工作台 · 数据来自演示样例</view>
				</view>
				<text class="tag y">已登录</text>
			</view>
		</view>

		<view class="tabs">
			<text v-for="t in tabs" :key="t.k" class="tab" :class="{ on: tab === t.k }" @click="switchTab(t.k)">{{ t.t }}</text>
		</view>

		<block v-if="tab === 'data'">
			<view class="sec">运营概览</view>
			<view class="stats">
				<view class="stat"><b>5</b><span>在册动物</span></view>
				<view class="stat"><b>6</b><span>地图点位</span></view>
				<view class="stat"><b>5</b><span>物资信息</span></view>
				<view class="stat"><b>2</b><span>注册用户</span></view>
			</view>
			<view class="card">
				<view class="sec">待办事项</view>
				<view class="todo"><text>📮 待审核上报</text><b>2</b></view>
				<view class="todo"><text>📄 待审核领养申请</text><b>1</b></view>
				<view class="todo"><text>📚 待审核科普内容</text><b>0</b></view>
			</view>
		</block>

		<block v-if="tab === 'user'">
			<view class="card" v-for="u in users" :key="u.id">
				<view class="row"><view class="avatar">{{ u.nick.slice(0,1) }}</view><view class="grow"><b>{{ u.nick }}</b><view class="muted">{{ u.phone }} · {{ u.role }}</view></view><text class="tag b">正常</text></view>
			</view>
		</block>

		<block v-if="tab === 'audit'">
			<view class="card" v-for="a in audits" :key="a.id">
				<view class="row"><view class="avatar">{{ a.ic }}</view><view class="grow"><b>{{ a.title }}</b><view class="muted">{{ a.desc }}</view></view><text class="tag" :class="a.done ? 'g' : 'y'">{{ a.done ? '已处理' : '待审核' }}</text></view>
				<view class="btns" v-if="!a.done">
					<text class="btn ghost" @click="reject(a)">驳回</text>
					<text class="btn y" @click="approve(a)">通过</text>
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

		<view class="pad"><button class="btn ghost block" @click="out">退出管理</button></view>
		<view style="height:60rpx"></view>
	</view>
</template>

<script>
import { toast, logout } from '@/store/index.js'
import { conversations, onChatMessage, SERVICE_ID } from '@/utils/chat.js'
export default {
	onShow() {
		if (this.tab === 'service') this.loadService()
		this.off = onChatMessage(() => { if (this.tab === 'service') this.loadService() })
	},
	onHide() { if (this.off) { this.off(); this.off = null } },
	onUnload() { if (this.off) { this.off(); this.off = null } },
	data() {
		return {
			tab: 'data',
			tabs: [{k:'data',t:'概览'},{k:'user',t:'用户'},{k:'audit',t:'审核'},{k:'content',t:'内容'},{k:'service',t:'客服消息'},{k:'log',t:'日志'}],
			serviceList: [],
			off: null,
			users: [
				{ id: 1, nick: '演示用户', phone: '138****0001', role: '普通用户' },
				{ id: 2, nick: '星栖社区救助站', phone: '138****0002', role: '救助站' },
				{ id: 3, nick: '志愿者 阿琳', phone: '139****2210', role: '志愿者' }
			],
			audits: [
				{ id: 1, ic: '📮', title: '受伤橘猫上报', desc: '七星区 · 七星路 · 紧急求助', done: false },
				{ id: 2, ic: '📄', title: '小橘 · 领养申请', desc: '申请人：张三 · 预审通过', done: false },
				{ id: 3, ic: '📦', title: '猫粮 10kg 捐赠', desc: '居民李女士 · 待对接', done: true }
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
	methods: {
		loadService() {
			conversations(SERVICE_ID).then(rows => { this.serviceList = rows || [] }).catch(() => { this.serviceList = [] })
		},
		switchTab(k) {
			this.tab = k
			if (k === 'service') this.loadService()
		},
		openServiceChat(c) {
			uni.navigateTo({ url: '/pages/chat/chat?peerId=' + c.peerId + '&peerName=' + encodeURIComponent(c.peerName || '用户') + '&kind=service' })
		},
		approve(a) { a.done = true; toast('已通过：' + a.title) },
		reject(a) { a.done = true; toast('已驳回：' + a.title) },
		offline(c) { toast('已下架：' + c.title) },
		out() { logout(); uni.reLaunch({ url: '/pages/login/login' }) }
	}
}
</script>

<style scoped>
.admin { min-height: 100vh; background: #FAF8F3; padding-bottom: 30rpx; }
.hero { background: linear-gradient(180deg,#FFE9A8,#FFF6DF); padding: 70rpx 28rpx 28rpx; border-radius: 0 0 36rpx 36rpx; }
.logo { width: 80rpx; height: 80rpx; border-radius: 24rpx; background: #FFC531; display: flex; align-items: center; justify-content: center; font-size: 40rpx; }
h2 { font-size: 32rpx; font-weight: 700; }
.sub { font-size: 22rpx; color: #8C8272; margin-top: 6rpx; }
.tabs { display: flex; gap: 10rpx; margin: 24rpx 28rpx 10rpx; flex-wrap: wrap; }
.tab { font-size: 24rpx; padding: 12rpx 24rpx; border-radius: 999rpx; background: #fff; border: 1rpx solid #EFE8DA; color: #958B79; }
.tab.on { background: #FFC531; border-color: #FFB300; color: #5A3D00; font-weight: 700; }
.sec { font-size: 26rpx; font-weight: 700; margin: 20rpx 28rpx 12rpx; }
.stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 12rpx; margin: 0 28rpx; }
.stat { background: #fff; border: 1rpx solid #EFE8DA; border-radius: 16rpx; padding: 20rpx 8rpx; text-align: center; }
.stat b { display: block; font-size: 34rpx; color: #8A5F00; }
.stat span { display: block; font-size: 20rpx; color: #958B79; margin-top: 6rpx; }
.card { background: #fff; border: 1rpx solid #EFE8DA; border-radius: 18rpx; margin: 14rpx 28rpx; padding: 20rpx; box-shadow: 0 4px 16px rgba(120,90,20,.07); }
.todo { display: flex; justify-content: space-between; font-size: 24rpx; padding: 14rpx 0; border-bottom: 1rpx dashed #EFE8DA; }
.todo:last-child { border-bottom: none; }
.row { display: flex; align-items: center; gap: 16rpx; }
.grow { flex: 1; min-width: 0; }
.avatar { width: 64rpx; height: 64rpx; border-radius: 20rpx; background: #FFF6DF; display: flex; align-items: center; justify-content: center; font-size: 30rpx; flex: 0 0 auto; }
.muted { font-size: 22rpx; color: #958B79; margin-top: 6rpx; }
.btns { display: flex; gap: 12rpx; margin-top: 16rpx; }
.btn { font-size: 24rpx; padding: 12rpx 22rpx; border-radius: 12rpx; text-align: center; }
.btn.y { background: #FFC531; color: #5A3D00; font-weight: 700; }
.btn.ghost { background: #fff; color: #8A7B5C; border: 1rpx solid #FFE2A0; }
.svc-card { cursor: pointer; }
.badge { min-width: 36rpx; height: 36rpx; padding: 0 8rpx; border-radius: 999rpx; background: #E8604C; color: #fff; font-size: 20rpx; display: flex; align-items: center; justify-content: center; }
.block { width: 100%; }
.pad { margin: 24rpx 28rpx; }
</style>
