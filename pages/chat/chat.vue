<template>
	<view class="page room">
		<view class="peer-bar">
			<text class="peer-name">{{ peerName }}</text>
			<text class="tag g tiny" v-if="peerOnline">在线</text>
			<text class="tag gray tiny" v-else>离线 · 消息会保留</text>
		</view>

		<view class="msgs">
			<view v-if="msgs.length === 0" class="tip">打个招呼吧，消息会实时送达哦</view>
			<view v-for="(m, i) in msgs" :key="m.id || i" class="bubble-row" :class="{ mine: m.fromId === me }">
				<view class="bubble" :class="m.fromId === me ? 'mine-b' : 'other-b'">{{ m.content }}</view>
				<view class="time">{{ shortTime(m.createTime) }}</view>
			</view>
		</view>

		<view class="composer">
			<input class="input" v-model="text" placeholder="输入消息…" confirm-type="send" @confirm="send" />
			<button class="send" :disabled="sending" @click="send">{{ sending ? '…' : '发送' }}</button>
		</view>
	</view>
</template>

<script>
import { state, toast } from '@/store/index.js'
import { connectChat, onChatMessage, chatMessages, sendChat, markChatRead, shortTime } from '@/utils/chat.js'

export default {
	data() {
		return {
			state,
			me: null,
			peerId: null,
			peerName: '聊天',
			kind: 'chat',
			msgs: [],
			text: '',
			sending: false,
			peerOnline: false,
			off: null
		}
	},
	onLoad(opt) {
		this.peerId = Number(opt.peerId)
		this.peerName = decodeURIComponent(opt.peerName || '聊天')
		this.kind = opt.kind || 'chat'
		this.me = state.user && state.user.id
		if (!this.me) {
			toast('请先登录')
			setTimeout(() => uni.reLaunch({ url: '/pages/login/login' }), 500)
			return
		}
		connectChat(this.me)
		this.loadHistory()
		this.off = onChatMessage((m) => {
			if ((m.fromId === this.peerId && m.toId === this.me) || (m.fromId === this.me && m.toId === this.peerId)) {
				this.msgs.push(m)
				this.scrollBottom()
				if (m.fromId === this.peerId) markChatRead(this.me, this.peerId).catch(() => {})
			}
		})
	},
	onUnload() {
		if (this.off) { this.off(); this.off = null }
	},
	methods: {
		shortTime,
		async loadHistory() {
			try {
				this.msgs = await chatMessages(this.me, this.peerId) || []
				await markChatRead(this.me, this.peerId).catch(() => {})
				this.scrollBottom()
			} catch (e) {
				this.msgs = []
			}
		},
		async send() {
			const content = (this.text || '').trim()
			if (!content) { toast('请输入消息'); return }
			if (this.sending) return
			this.sending = true
			try {
				const m = await sendChat(this.me, this.peerId, content, this.kind)
				this.msgs.push(m)
				this.text = ''
				this.scrollBottom()
			} catch (e) {
				toast('发送失败：' + (e.message || '后端未连接'))
			} finally {
				this.sending = false
			}
		},
		scrollBottom() {
			this.$nextTick(() => {
				uni.pageScrollTo({ scrollTop: 999999, duration: 100 })
			})
		}
	}
}
</script>

<style scoped>
.room { display: flex; flex-direction: column; height: 100vh; background: #FAF8F3; padding-bottom: 0; }
.peer-bar { padding: 20rpx 28rpx; background: #fff; border-bottom: 1rpx solid var(--line); display: flex; align-items: center; gap: 14rpx; }
.peer-name { font-size: 28rpx; font-weight: 700; }
.tiny { font-size: 19rpx !important; padding: 2rpx 10rpx; }
.msgs { flex: 1; overflow-y: auto; padding: 24rpx 20rpx 30rpx; }
.tip { text-align: center; color: var(--muted); font-size: 22rpx; padding: 60rpx 0; }
.bubble-row { display: flex; flex-direction: column; align-items: flex-start; margin-bottom: 24rpx; }
.bubble-row.mine { align-items: flex-end; }
.bubble { max-width: 78%; padding: 18rpx 24rpx; font-size: 27rpx; line-height: 1.5; word-break: break-all; }
.other-b { background: #fff; border-radius: 6rpx 20rpx 20rpx 20rpx; box-shadow: var(--shadow); }
.mine-b { background: var(--y); color: #4A3808; border-radius: 20rpx 6rpx 20rpx 20rpx; }
.time { font-size: 19rpx; color: var(--muted); margin-top: 8rpx; }
.composer { display: flex; gap: 16rpx; align-items: center; padding: 18rpx 20rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; border-top: 1rpx solid var(--line); }
.input { flex: 1; height: 76rpx; background: #F6F3EC; border-radius: 999rpx; padding: 0 28rpx; font-size: 26rpx; }
.send { height: 76rpx; padding: 0 36rpx; border-radius: 999rpx; background: var(--y); color: #4A3808; font-size: 26rpx; font-weight: 700; border: none; }
.send[disabled] { opacity: .5; }
</style>
