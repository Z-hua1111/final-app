<template>
	<view class="page">
		<view class="seg">
			<text v-for="t in tabs" :key="t.k" :class="{ on: tab === t.k }" @click="tab = t.k">{{ t.n }}</text>
		</view>
		<view v-if="loading" class="empty muted">加载中…</view>
		<block v-if="tab === 'need'">
			<view v-for="n in needList" :key="n.id" class="card sup">
				<view class="row"><b>{{ n.title }}</b><text v-if="n.urgent" class="tag r">紧急</text><view class="grow"></view><text class="tag">{{ n.status }}</text></view>
				<view class="muted">需求 {{ n.qty }} · {{ n.loc }}</view>
				<view class="muted">{{ n.who }} · {{ n.time }}</view>
				<button class="btn y" size="mini" @click="go('/pages/supplyDetail/supplyDetail?id=' + n.id)">我要对接</button>
			</view>
			<view v-if="!loading && needList.length === 0" class="empty muted">暂时没有物资求助</view>
		</block>
		<block v-else-if="tab === 'donate'">
			<view v-for="d in donateList" :key="d.id" class="card sup">
				<view class="row"><b>{{ d.title }}</b><view class="grow"></view><text class="tag g">{{ d.status }}</text></view>
				<view class="muted">{{ d.qty }} · {{ d.loc }}</view>
				<view class="muted">{{ d.who }} · {{ d.time }}</view>
				<button class="btn y" size="mini" @click="go('/pages/supplyDetail/supplyDetail?id=' + d.id)">查看详情</button>
			</view>
			<view v-if="!loading && donateList.length === 0" class="empty muted">暂时没有捐赠信息</view>
		</block>
		<block v-else>
			<view class="card ledger">
				<view v-for="(l, i) in ledger" :key="i" class="row lr"><text class="muted">{{ l.t }}</text><text class="grow">{{ l.n }}</text><text class="tag" :class="l.io === '入库' ? 'g' : 'r'">{{ l.io }}</text></view>
			</view>
		</block>
		<view class="pad"><button class="btn y block" @click="go('/pages/supplyForm/supplyForm')">发布物资</button></view>
	</view>
</template>
<script>
import { state, ledger, toast } from '@/store/index.js'
import { fetchSupplies } from '@/utils/api.js'
export default {
	data() {
		return {
			tab: 'need',
			loading: true,
			ledger,
			needList: [],
			donateList: [],
			tabs: [{ k: 'need', n: '物资求助' }, { k: 'donate', n: '捐赠信息' }, { k: 'ledger', n: '物资台账' }]
		}
	},
	onLoad() {
		this.tab = state.supplyTab || 'need'
	},
	onShow() {
		// 发布 / 对接后返回要看到最新状态
		this.load()
	},
	methods: {
		async load() {
			try {
				const [needs, donates] = await Promise.all([fetchSupplies('need'), fetchSupplies('donate')])
				this.needList = needs
				this.donateList = donates
			} catch (e) {
				// 后端没开时用本地演示数据兜底
				this.needList = state.needList
				this.donateList = state.donateList
				toast('物资数据来自本地演示')
			} finally {
				this.loading = false
			}
		},
		go(url) {
			uni.navigateTo({ url })
		}
	}
}
</script>
<style scoped>
.seg { display: flex; gap: 12rpx; padding: 24rpx 28rpx 0; }
.seg text { flex: 1; text-align: center; padding: 16rpx; background: #FFF; border-radius: 999rpx; font-size: 24rpx; }
.seg text.on { background: var(--y); font-weight: 700; }
.sup .muted { margin-top: 8rpx; font-size: 24rpx; }
.sup .btn { margin-top: 16rpx; }
.ledger { padding: 8rpx 20rpx; }
.lr { padding: 20rpx 0; border-bottom: 1rpx solid var(--line); font-size: 25rpx; }
.empty { text-align: center; padding: 60rpx 40rpx; }
</style>
