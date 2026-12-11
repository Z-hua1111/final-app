<template>
	<view class="page">
		<view class="pad"><h2 class="title">搜索「{{ kw }}」</h2></view>

		<view v-if="total === 0" class="empty muted">
			没有找到和「{{ kw }}」相关的动物、点位、物资或科普
		</view>

		<view v-for="g in groups" :key="g.key">
			<view v-if="g.list.length" class="sec">
				<view class="sec-h"><h2>{{ g.name }}</h2><text class="more">{{ g.list.length }} 条</text></view>
				<view v-for="item in g.list" :key="g.key + '-' + item.id" class="card row" @click="open(g.key, item)">
					<view class="thumb" :style="{ background: item.bg }">{{ item.emoji }}</view>
					<view class="grow">
						<b>{{ item.title }}</b>
						<view class="muted sub">{{ item.sub }}</view>
					</view>
					<text class="arrow">›</text>
				</view>
			</view>
		</view>

		<view style="height:120rpx"></view>
	</view>
</template>

<script>
import { state, animals, points, articles, courses } from '@/store/index.js'
import { fetchSupplies } from '@/utils/api.js'

const has = (kw, fields) => fields.some(f => f && String(f).toLowerCase().includes(kw))

export default {
	data() {
		return {
			kw: '',
			supplies: []
		}
	},
	computed: {
		kwLower() { return this.kw.toLowerCase() },
		groups() {
			const kw = this.kwLower

			const animalList = animals
				.filter(a => has(kw, [a.name, a.type, a.fur, a.temper, a.loc, a.desc, a.org, a.finder, a.age, a.gender]))
				.map(a => ({ id: a.id, emoji: a.emoji, bg: a.bg, title: a.name, sub: a.type + ' · ' + a.loc, raw: a }))

			const pointList = points
				.filter(p => has(kw, [p.title, p.desc, p.type, p.contact, p.emoji]))
				.map(p => ({ id: p.id, emoji: p.emoji, bg: '#FDECDD', title: p.title, sub: p.type + ' · ' + p.desc, raw: p }))

			const supplyList = this.supplies
				.filter(s => has(kw, [s.title, s.loc, s.who, s.desc, s.qty]))
				.map(s => ({ id: s.id, emoji: '📦', bg: '#E7F4EC', title: s.title, sub: (s.qty || '') + ' · ' + s.loc, raw: s }))

			const articleList = articles
				.map((a, i) => ({ a, i }))
				.filter(x => has(kw, [x.a.t, x.a.s, x.a.b]))
				.map(x => ({ id: x.a.id, idx: x.i, emoji: '📄', bg: '#E9F2FB', title: x.a.t, sub: x.a.s, raw: x.a }))

			const courseList = courses
				.map((c, i) => ({ c, i }))
				.filter(x => has(kw, [x.c.t, x.c.d, x.c.e]))
				.map(x => ({ id: x.c.id, idx: x.i, emoji: x.c.e, bg: '#FCEFD6', title: x.c.t, sub: x.c.d, raw: x.c }))

			return [
				{ key: 'animal', name: '动物档案', list: animalList },
				{ key: 'point', name: '救助点位', list: pointList },
				{ key: 'supply', name: '物资互助', list: supplyList },
				{ key: 'article', name: '科普文章', list: articleList },
				{ key: 'course', name: '科普课程', list: courseList }
			]
		},
		total() { return this.groups.reduce((n, g) => n + g.list.length, 0) }
	},
	onLoad(o) {
		this.kw = o && o.kw ? decodeURIComponent(o.kw) : ''
		this.loadSupplies()
	},
	methods: {
		async loadSupplies() {
			try {
				const [needs, donates] = await Promise.all([fetchSupplies('need'), fetchSupplies('donate')])
				this.supplies = [...needs, ...donates]
			} catch (e) {
				// 后端没开时用本地演示物资兜底
				this.supplies = [...state.needList, ...state.donateList]
			}
		},
		open(key, item) {
			const r = item.raw
			if (key === 'animal') {
				uni.navigateTo({ url: '/pages/animal/animal?id=' + r.id })
			} else if (key === 'point') {
				state.selectedPoint = r.id
				uni.switchTab({ url: '/pages/map/map' })
			} else if (key === 'supply') {
				uni.navigateTo({ url: '/pages/supplyDetail/supplyDetail?id=' + r.id })
			} else if (key === 'article') {
				uni.navigateTo({ url: '/pages/article/article?i=' + item.idx })
			} else if (key === 'course') {
				uni.navigateTo({ url: '/pages/course/course?i=' + item.idx })
			}
		}
	}
}
</script>

<style scoped>
.title { font-size: 32rpx; margin: 0; }
.sub { margin-top: 6rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.thumb { width: 96rpx; height: 96rpx; border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 48rpx; flex: 0 0 auto; }
.arrow { color: var(--muted); font-size: 36rpx; }
.empty { text-align: center; padding: 100rpx 40rpx; }
</style>
