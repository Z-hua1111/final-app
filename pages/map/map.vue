<template>
	<view class="page map-page">
		<view class="mapbox" :class="{ dragging }" ref="mapbox"
			@touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd" @touchcancel="onTouchEnd"
			@mousedown="onMouseDown">
			<!-- 世界层：底图、点位、我的位置，整体 translate + scale -->
			<view class="map-world" :style="worldStyle">
				<!-- 底图：网格 + 道路 + 水塘（矢量 DOM，初始视角还原原来的手绘地图，拖远后继续有路有塘） -->
				<view class="grid-world"></view>
				<view v-for="(r, i) in mapRoads" :key="'road' + i" class="road" :style="r"></view>
				<view v-for="(p, i) in mapPonds" :key="'pond' + i" class="pond" :style="p"></view>
				<!-- 我的位置 -->
				<view v-if="myWorld" class="me" :style="meStyle">
					<view class="me-ring"></view>
					<view class="me-dot"></view>
				</view>
				<!-- 点位 -->
				<view v-for="p in shownPoints" :key="p.id" class="mpin" :style="pinStyle(p)" @click.stop="onPinClick(p)">
					<view v-if="state.selectedPoint === p.id" class="bubble"><b>{{ p.title }}</b><br>{{ p.type }} · {{ p.contact }}</view>
					<image v-if="p.type === 'TNR 待抓捕'" class="pin-img" src="/static/icons/glove.png" mode="aspectFit"></image>
					<text v-else class="pin-emoji">{{ p.emoji }}</text>
				</view>
			</view>
			<!-- 固定在视口的控件：不随地图拖动 -->
			<view class="filter-bar" @touchstart.stop="noop" @mousedown.stop="noop" @wheel.stop.prevent="noop">
				<text class="fb addr" @click="relocate">
					<image class="fb-pin" src="/static/icons/pin.svg" mode="aspectFit"></image>{{ addrText }}
				</text>
				<view class="fb-right">
					<text class="fb" :class="{ on: state.mapFilters.length }" @click="toggleFilter">筛选 ▾ {{ state.mapFilters.length ? '(' + state.mapFilters.length + ')' : '' }}</text>
				</view>
			</view>
			<view v-if="filterOpen" class="fp-mask" @click="closeFilter" @touchstart.stop="noop" @mousedown.stop="noop" @wheel.stop.prevent="noop"></view>
			<view v-if="filterOpen" class="filter-pop" @touchstart.stop="noop" @mousedown.stop="noop" @wheel.stop.prevent="noop">
				<view class="fp-head">
					<text class="fp-title">按点位类型筛选</text>
					<text class="fp-clear" @click="clearDraft">清空</text>
				</view>
				<view class="fp-chips">
					<view v-for="t in types" :key="t" class="fchip" :class="{ on: draftFilters.includes(t) }" @click="toggleType(t)">
						{{ t }}
					</view>
				</view>
				<view class="fp-done" :class="{ on: draftFilters.length }" @click="applyFilters">
					{{ draftFilters.length ? '完成筛选（' + draftFilters.length + '）' : '全部显示' }}
				</view>
			</view>
			<!-- 缩放控件：按钮点击平滑缩放，也支持滚轮/双指 -->
			<view class="zoom-ctrl" @touchstart.stop="noop" @mousedown.stop="noop" @wheel.stop.prevent="noop">
				<view class="zbtn" @click="zoomIn">＋</view>
				<view class="zbtn" @click="zoomOut">−</view>
				<view class="zbtn zreset" @click="resetZoom">⟲</view>
			</view>
			<!-- 定位到我 -->
			<view class="locate-btn" :class="{ busy: state.locState === 'locating' }" @click="goMyLocation"
				@touchstart.stop="noop" @mousedown.stop="noop" @wheel.stop.prevent="noop">
				<image class="locate-ico" src="/static/icons/locate.svg" mode="aspectFit"></image>
			</view>
			<view class="map-hint">拖动平移 · 滚轮/双指缩放</view>
			<view class="pin-report" @click="go('/pages/report/report?mode=pin')"
				@touchstart.stop="noop" @mousedown.stop="noop" @wheel.stop.prevent="noop">＋</view>
		</view>

		<view class="drawer">
			<view class="handle">━━</view>
			<view class="sec-h"><h2>附近点位（{{ shownPoints.length }}）</h2><text class="more">{{ state.lat ? '按距离排序' : '未定位' }}</text></view>
			<view v-for="p in shownPoints" :key="p.id" class="menu-item" @click="openPoint(p)">
				<image v-if="p.type === 'TNR 待抓捕'" class="mi-img" src="/static/icons/glove.png" mode="aspectFit"></image>
				<text v-else class="mi">{{ p.emoji }}</text>
				<view class="grow">
					<view class="pmtitle">{{ p.title }}</view>
					<view class="muted clip">{{ p.desc }}…</view>
				</view>
				<text v-if="p.km != null" class="pkm">{{ p.km.toFixed(1) }} km</text>
				<text class="arrow">›</text>
			</view>
			<view style="height:140rpx"></view>
		</view>
	</view>
</template>

<script>
import { state, points, locateMe, toast } from '@/store/index.js'
import { fetchPoints } from '@/utils/api.js'
import { toMapPercent, percentDistanceKm } from '@/utils/location.js'

/* 世界坐标 0~750（与旧版 750rpx 设计稿 1:1）；底图铺到 -EDGE ~ WORLD+EDGE，拖不出白边，视觉上无限 */
const WORLD = 750
const EDGE = 4000
const EXTENT = WORLD + EDGE * 2
const ROAD_LEN = 15000

export default {
	data() {
		return {
			state,
			points: points.slice(),
			types: ['紧急求助', '固定投喂点', '救助站', 'TNR 待抓捕', '待领养'],
			filterOpen: false,
			draftFilters: [],
			// 相机：世界层变换 = translate3d(tx, ty, 0) scale(scale)
			scale: 0.5,
			fitScale: 0.5,
			minScale: 0.175,
			maxScale: 2.1,
			tx: 0,
			ty: 0,
			mapW: 375,
			mapH: 380,
			rect: { left: 0, top: 0, width: 375, height: 380 },
			dragging: false,
			_inited: false,
			_zoomRaf: 0,
			_inerRaf: 0,
			// 滚轮平滑缩放
			_wRaf: 0,
			_wTarget: null,
			_wSX: 0,
			_wSY: 0,
			// 拖动手势
			_mode: '',
			_startX: 0,
			_startY: 0,
			_startTx: 0,
			_startTy: 0,
			_moved: 0,
			_velX: 0,
			_velY: 0,
			_prevX: 0,
			_prevY: 0,
			_prevT: 0,
			_mouseDown: false,
			_lastTouch: 0,
			// 双指捏合
			_pinchDist: 1,
			_pinchScale: 1,
			_pinchWX: 0,
			_pinchWY: 0
		}
	},
	computed: {
		worldStyle() {
			return { transform: 'translate3d(' + this.tx + 'px,' + this.ty + 'px,0) scale(' + this.scale + ')' }
		},
		/* 底图道路：沿用原图三条路的角度/宽度/位置，按固定间距重复铺满大世界；初始视角里正好就是原来那三条 */
		mapRoads() {
			const list = []
			const cx = WORLD / 2
			const L = ROAD_LEN
			// 横向 -8° 主路（原 mr1）
			for (let k = -5; k <= 5; k++) {
				const c = 248 + k * 1050
				list.push({
					left: cx + 'px', top: c + 'px', width: L + 'px', height: '46px',
					transform: 'translate(-50%,-50%) rotate(-8deg)'
				})
			}
			// 纵向 10° 主路（原 mr2）
			for (let k = -4; k <= 4; k++) {
				const c = 173 + k * 1200
				list.push({
					left: c + 'px', top: cx + 'px', width: '46px', height: L + 'px',
					transform: 'translate(-50%,-50%) rotate(10deg)'
				})
			}
			// 横向 4° 次路（原 mr3，窄一些）
			for (let k = -5; k <= 5; k++) {
				const c = 557 + k * 900
				list.push({
					left: cx + 'px', top: c + 'px', width: L + 'px', height: '34px',
					transform: 'translate(-50%,-50%) rotate(4deg)'
				})
			}
			return list
		},
		/* 底图水塘：原图右下角那片，按网格错落重复铺出去 */
		mapPonds() {
			const list = []
			const rnd = (n) => {
				const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
				return v - Math.floor(v)
			}
			for (let i = -3; i <= 3; i++) {
				for (let j = -3; j <= 3; j++) {
					const seed = (i + 11) * 97 + (j + 17) * 31
					const home = i === 0 && j === 0
					const x = 650 + i * 1500 + (home ? 0 : (rnd(seed) - 0.5) * 560)
					const y = 680 + j * 1350 + (home ? 0 : (rnd(seed + 7) - 0.5) * 500)
					const w = home ? 320 : 260 + rnd(seed + 13) * 120
					const h = home ? 240 : 190 + rnd(seed + 19) * 90
					const ang = home ? -20 : -26 + rnd(seed + 23) * 16
					list.push({
						left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px',
						transform: 'translate(-50%,-50%) rotate(' + ang.toFixed(1) + 'deg)'
					})
				}
			}
			return list
		},
		/* 点位/我的标记反向缩放，保持屏幕大小恒定（地图缩放时图标不变形） */
		markerK() { return 1 / this.scale },
		myPos() {
			if (!this.state.lat) return null
			return toMapPercent(this.state.lat, this.state.lng)
		},
		myWorld() {
			const m = this.myPos
			if (!m) return null
			return { x: m.x / 100 * WORLD, y: m.y / 100 * WORLD }
		},
		meStyle() {
			const m = this.myWorld
			if (!m) return {}
			return {
				left: m.x + 'px',
				top: m.y + 'px',
				transform: 'translate(-50%,-50%) scale(' + this.markerK + ')'
			}
		},
		addrText() {
			if (this.state.locState === 'locating') return '定位中…'
			return this.state.city || '点击定位'
		},
		shownPoints() {
			const list = this.points.filter(p => this.state.mapFilters.length === 0 || this.state.mapFilters.includes(p.type))
			const me = this.myPos
			const out = list.map(p => {
				const row = { ...p, wx: p.x / 100 * WORLD, wy: p.y / 100 * WORLD }
				if (me) row.km = percentDistanceKm(me, { x: p.x, y: p.y })
				return row
			})
			if (me) out.sort((a, b) => a.km - b.km)
			return out
		}
	},
	onShow() {
		this.refreshRect()
		this.loadPoints()
		this.ensureLocated()
		// #ifdef H5
		this.bindH5Events()
		// #endif
	},
	onReady() {
		this.refreshRect(() => { if (!this._inited) this.initView() })
		// 窗口尺寸变化时刷新视口矩形（初始视角不跳）
		if (typeof uni.onWindowResize === 'function') {
			uni.onWindowResize(() => { this.refreshRect() })
		}
		// #ifdef H5
		this.bindH5Events()
		// #endif
	},
	unmounted() {
		this.stopAnim()
		this.stopWheel()
		this.stopInertia()
		// #ifdef H5
		this.unbindH5Events()
		// #endif
	},
	methods: {
		noop() {},
		// #ifdef H5
		/* H5 端：鼠标拖动用 window 级 mousemove/mouseup；滚轮直接挂原生 wheel（模板 @wheel 在 H5 里不一定触发） */
		bindH5Events() {
			if (!this._winMove) {
				this._winMove = (ev) => this.onWinMouseMove(ev)
				this._winUp = (ev) => this.onWinMouseUp(ev)
				window.addEventListener('mousemove', this._winMove)
				window.addEventListener('mouseup', this._winUp)
			}
			if (!this._wheelEl) {
				let el = this.$refs && this.$refs.mapbox
				if (Array.isArray(el)) el = el[0]
				if (el && el.$el) el = el.$el
				if (!el || typeof el.addEventListener !== 'function') el = document.querySelector('.mapbox')
				if (el && typeof el.addEventListener === 'function') {
					this._wheelEl = el
					this._wheelFn = (ev) => {
						const tg = ev.target
						// 控件区域不让滚轮缩放地图，但依然拦掉页面滚动
						if (tg && tg.closest && tg.closest('.zoom-ctrl, .locate-btn, .pin-report, .filter-bar, .filter-pop')) {
							ev.preventDefault()
							return
						}
						ev.preventDefault()
						this.onWheel(ev)
					}
					el.addEventListener('wheel', this._wheelFn, { passive: false })
				}
			}
		},
		unbindH5Events() {
			if (this._winMove) { window.removeEventListener('mousemove', this._winMove); this._winMove = null }
			if (this._winUp) { window.removeEventListener('mouseup', this._winUp); this._winUp = null }
			if (this._wheelEl && this._wheelFn) {
				this._wheelEl.removeEventListener('wheel', this._wheelFn, { passive: false })
			}
			this._wheelEl = null
			this._wheelFn = null
		},
		// #endif
		/* ===== 尺寸/初始化 ===== */
		refreshRect(cb) {
			uni.createSelectorQuery().in(this).select('.mapbox').boundingClientRect((rect) => {
				if (rect && rect.width) {
					this.rect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
					this.mapW = rect.width
					this.mapH = rect.height
				}
				if (cb) cb()
			}).exec()
		},
		initView() {
			// 初始视角铺满整张原地图（world 0~750 正好对应旧版 750rpx）
			const s0 = (this.mapW || 375) / WORLD
			this.fitScale = s0
			this.minScale = s0 * 0.35
			this.maxScale = s0 * 4.2
			this.scale = s0
			this.centerOn(WORLD / 2, WORLD / 2, s0, false)
			this._inited = true
		},
		clampScale(s) {
			return Math.max(this.minScale, Math.min(this.maxScale, s))
		},
		/* 平移限制在底图范围内，任何缩放级别都不露白边 */
		clampPan() {
			const s = this.scale
			const minX = this.mapW - (WORLD + EDGE) * s
			const maxX = EDGE * s
			const minY = this.mapH - (WORLD + EDGE) * s
			const maxY = EDGE * s
			this.tx = minX > maxX ? (minX + maxX) / 2 : Math.max(minX, Math.min(maxX, this.tx))
			this.ty = minY > maxY ? (minY + maxY) / 2 : Math.max(minY, Math.min(maxY, this.ty))
		},
		/* 把世界点 (wx, wy) 放到视口中央 */
		centerOn(wx, wy, s, animate) {
			const ns = this.clampScale(s)
			const tx = this.mapW / 2 - wx * ns
			const ty = this.mapH / 2 - wy * ns
			if (animate) this.animateTo(tx, ty, ns)
			else { this.scale = ns; this.tx = tx; this.ty = ty; this.clampPan() }
		},
		/* 以视口内 (sx, sy) 为锚点缩放到 scale * factor */
		zoomAt(factor, sx, sy) {
			const ns = this.clampScale(this.scale * factor)
			if (Math.abs(ns - this.scale) < 1e-6) return
			const wx = (sx - this.tx) / this.scale
			const wy = (sy - this.ty) / this.scale
			this.scale = ns
			this.tx = sx - wx * ns
			this.ty = sy - wy * ns
			this.clampPan()
		},
		/* 相机动画：中心线性、缩放按对数（视觉速度均匀，放大缩小自然） */
		animateTo(tx2, ty2, s2, dur) {
			this.stopAnim()
			this.stopWheel()
			this.stopInertia()
			dur = dur || 320
			const st = Date.now()
			const s0 = this.scale
			const tx0 = this.tx
			const ty0 = this.ty
			const cx0 = (this.mapW / 2 - tx0) / s0
			const cy0 = (this.mapH / 2 - ty0) / s0
			const cx1 = (this.mapW / 2 - tx2) / s2
			const cy1 = (this.mapH / 2 - ty2) / s2
			const step = () => {
				const p = Math.min(1, (Date.now() - st) / dur)
				const k = 1 - Math.pow(1 - p, 3)
				const s = s0 * Math.pow(s2 / s0, k)
				const cx = cx0 + (cx1 - cx0) * k
				const cy = cy0 + (cy1 - cy0) * k
				this.scale = s
				this.tx = this.mapW / 2 - cx * s
				this.ty = this.mapH / 2 - cy * s
				this.clampPan()
				if (p < 1) this._zoomRaf = requestAnimationFrame(step)
				else this._zoomRaf = 0
			}
			this._zoomRaf = requestAnimationFrame(step)
		},
		stopAnim() {
			if (this._zoomRaf) { cancelAnimationFrame(this._zoomRaf); this._zoomRaf = 0 }
		},
		stopInertia() {
			if (this._inerRaf) { cancelAnimationFrame(this._inerRaf); this._inerRaf = 0 }
		},
		stopWheel() {
			if (this._wRaf) { cancelAnimationFrame(this._wRaf); this._wRaf = 0 }
			this._wTarget = null
		},
		/* ===== 缩放操作 ===== */
		onWheel(e) {
			if (!e || !this._inited) return
			let dy = e.deltaY || 0
			if (!dy) return
			if (e.deltaMode === 1) dy *= 16
			else if (e.deltaMode === 2) dy *= (this.mapH || 380)
			this.stopAnim()
			this.stopInertia()
			const left = this.rect.left || 0
			const top = this.rect.top || 0
			const sx = typeof e.clientX === 'number' ? e.clientX - left : this.mapW / 2
			const sy = typeof e.clientY === 'number' ? e.clientY - top : this.mapH / 2
			// 鼠标一格约 100；触控板捏合（ctrlKey）增量小，加大系数
			const k = e.ctrlKey ? 0.01 : 0.0018
			const base = this._wTarget != null ? this._wTarget : this.scale
			this._wTarget = this.clampScale(base * Math.exp(-dy * k))
			this._wSX = sx
			this._wSY = sy
			this.startWheelAnim()
		},
		/* 滚轮平滑缩放：每帧向目标比例逼近，围绕鼠标位置，不会一格一跳 */
		startWheelAnim() {
			if (this._wRaf) return
			const step = () => {
				const t = this._wTarget
				if (t == null) { this._wRaf = 0; return }
				const cur = this.scale
				const diff = t - cur
				if (Math.abs(diff) <= Math.max(1e-4, t * 0.003)) {
					this.zoomAt(t / cur, this._wSX, this._wSY)
					this._wTarget = null
					this._wRaf = 0
					return
				}
				this.zoomAt((cur + diff * 0.3) / cur, this._wSX, this._wSY)
				this._wRaf = requestAnimationFrame(step)
			}
			this._wRaf = requestAnimationFrame(step)
		},
		zoomStep(mult) {
			this.stopWheel()
			const s2 = this.clampScale(this.scale * mult)
			if (Math.abs(s2 - this.scale) < 1e-6) return
			const cx = (this.mapW / 2 - this.tx) / this.scale
			const cy = (this.mapH / 2 - this.ty) / this.scale
			this.animateTo(this.mapW / 2 - cx * s2, this.mapH / 2 - cy * s2, s2, 240)
		},
		zoomIn() { this.zoomStep(1.5) },
		zoomOut() { this.zoomStep(1 / 1.5) },
		resetZoom() {
			this.centerOn(WORLD / 2, WORLD / 2, this.fitScale, true)
		},
		/* ===== 拖动 / 惯性 ===== */
		beginPan(x, y) {
			this.stopWheel()
			this._mode = 'pan'
			this._startX = x
			this._startY = y
			this._startTx = this.tx
			this._startTy = this.ty
			this._moved = 0
			this._velX = 0
			this._velY = 0
			this._prevX = x
			this._prevY = y
			this._prevT = Date.now()
		},
		movePan(x, y) {
			const dx = x - this._startX
			const dy = y - this._startY
			if (Math.abs(dx) + Math.abs(dy) > 3) {
				this._moved = Math.max(this._moved, Math.abs(dx) + Math.abs(dy))
			}
			this.tx = this._startTx + dx
			this.ty = this._startTy + dy
			this.clampPan()
			const now = Date.now()
			const dt = now - this._prevT
			if (dt >= 10) {
				const ix = (x - this._prevX) / dt
				const iy = (y - this._prevY) / dt
				this._velX = this._velX * 0.3 + ix * 0.7
				this._velY = this._velY * 0.3 + iy * 0.7
				this._prevX = x
				this._prevY = y
				this._prevT = now
			}
		},
		releasePan() {
			// 松手前一小段时间还在移动才触发惯性，停住再松手不会滑
			if (Date.now() - this._prevT < 120) this.startInertia(this._velX, this._velY)
		},
		startInertia(vx, vy) {
			this.stopInertia()
			if (!isFinite(vx) || !isFinite(vy)) return
			let sp = Math.hypot(vx, vy)
			if (sp < 0.05) return
			const maxV = 2.6
			if (sp > maxV) { vx = vx / sp * maxV; vy = vy / sp * maxV; sp = maxV }
			let last = Date.now()
			const step = () => {
				const now = Date.now()
				const dt = Math.min(32, now - last)
				last = now
				this.tx += vx * dt
				this.ty += vy * dt
				this.clampPan()
				const decay = Math.pow(0.94, dt / 16.67)
				vx *= decay
				vy *= decay
				if (Math.hypot(vx, vy) > 0.02) {
					this._inerRaf = requestAnimationFrame(step)
				} else {
					this._inerRaf = 0
				}
			}
			this._inerRaf = requestAnimationFrame(step)
		},
		/* ===== 触屏：单指拖动 / 双指捏合（同时可平移） ===== */
		onTouchStart(e) {
			const ts = (e && e.touches) || []
			this._lastTouch = Date.now()
			this.stopAnim()
			this.stopWheel()
			this.stopInertia()
			this.dragging = true
			if (ts.length >= 2) this.beginPinch(ts)
			else if (ts.length === 1) this.beginPan(ts[0].clientX, ts[0].clientY)
		},
		beginPinch(ts) {
			this._mode = 'pinch'
			const a = ts[0]
			const b = ts[1]
			this._pinchDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1
			this._pinchScale = this.scale
			const mx = (a.clientX + b.clientX) / 2 - (this.rect.left || 0)
			const my = (a.clientY + b.clientY) / 2 - (this.rect.top || 0)
			this._pinchWX = (mx - this.tx) / this.scale
			this._pinchWY = (my - this.ty) / this.scale
			this._moved = 99
		},
		movePinch(ts) {
			const a = ts[0]
			const b = ts[1]
			const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
			if (!d) return
			const ns = this.clampScale(this._pinchScale * (d / this._pinchDist))
			const mx = (a.clientX + b.clientX) / 2 - (this.rect.left || 0)
			const my = (a.clientY + b.clientY) / 2 - (this.rect.top || 0)
			this.scale = ns
			this.tx = mx - this._pinchWX * ns
			this.ty = my - this._pinchWY * ns
			this.clampPan()
		},
		onTouchMove(e) {
			const ts = (e && e.touches) || []
			if (ts.length >= 2) {
				if (this._mode !== 'pinch') this.beginPinch(ts)
				else this.movePinch(ts)
				return
			}
			if (ts.length === 1) {
				if (this._mode === 'pinch') this.beginPan(ts[0].clientX, ts[0].clientY)
				else if (this._mode === 'pan') this.movePan(ts[0].clientX, ts[0].clientY)
			}
		},
		onTouchEnd(e) {
			const ts = (e && e.touches) || []
			if (ts.length === 0) {
				if (this._mode === 'pan') this.releasePan()
				this._mode = ''
				this.dragging = false
			} else if (ts.length === 1 && this._mode === 'pinch') {
				// 双指抬起一根，剩下的手指继续拖
				this.beginPan(ts[0].clientX, ts[0].clientY)
			}
		},
		/* ===== 鼠标：左键拖动（H5 预览） ===== */
		onMouseDown(e) {
			// 触摸设备会补发模拟 mouse 事件，跳过避免重复触发
			if (Date.now() - this._lastTouch < 700) return
			if (e && typeof e.button === 'number' && e.button !== 0) return
			this.stopAnim()
			this.stopInertia()
			this._mouseDown = true
			this.dragging = true
			const x = typeof e.clientX === 'number' ? e.clientX : 0
			const y = typeof e.clientY === 'number' ? e.clientY : 0
			this.beginPan(x, y)
			if (e && e.preventDefault) e.preventDefault()
		},
		onWinMouseMove(e) {
			if (!this._mouseDown) return
			const x = typeof e.clientX === 'number' ? e.clientX : this._prevX
			const y = typeof e.clientY === 'number' ? e.clientY : this._prevY
			this.movePan(x, y)
		},
		onWinMouseUp() {
			if (!this._mouseDown) return
			this._mouseDown = false
			this.dragging = false
			if (this._mode === 'pan') this.releasePan()
			this._mode = ''
		},
		/* ===== 点位 ===== */
		pinStyle(p) {
			return {
				left: p.wx + 'px',
				top: p.wy + 'px',
				transform: 'translate(-50%,-50%) scale(' + this.markerK + ')'
			}
		},
		onPinClick(p) {
			// 拖动地图后松手不算点击
			if (this._moved > 6) { this._moved = 0; return }
			this.state.selectedPoint = p.id
		},
		/* ===== 定位 ===== */
		flyToMine() {
			const m = this.myWorld
			if (!m) return
			const s2 = this.clampScale(Math.max(this.scale, this.fitScale * 1.35))
			this.centerOn(m.x, m.y, s2, true)
		},
		goMyLocation() {
			if (this.state.lat) {
				const before = this.myWorld
				this.flyToMine()
				// 后台静默刷新坐标；位置有明显变化再跟过去
				locateMe(true).then(() => {
					const after = this.myWorld
					if (!before || !after || Math.hypot(after.x - before.x, after.y - before.y) > 8) this.flyToMine()
				}).catch(() => {})
			} else {
				locateMe(true).then(() => this.flyToMine()).catch((e) => toast((e && e.message) || '定位失败'))
			}
		},
		async ensureLocated() {
			const s = this.state.locState
			if (s === 'ok' || s === 'locating' || s === 'fail') return
			try {
				await locateMe()
			} catch (e) {
				console.warn('[地图] 定位失败：', e.message)
			}
		},
		async relocate() {
			try {
				const r = await locateMe(true)
				if (r && r.label) toast('已定位到 ' + r.label)
				this.flyToMine()
			} catch (e) {
				toast((e && e.message) || '定位失败')
			}
		},
		/* ===== 其它 ===== */
		async loadPoints() {
			try {
				const list = await fetchPoints()
				if (list && list.length) this.points = list
			} catch (e) {
				console.warn('[地图] 点位改用本地数据：', e.message)
			}
		},
		go(url) { uni.navigateTo({ url }) },
		/* 打开面板时把已生效的条件拷进草稿，改动只停在草稿里 */
		toggleFilter() {
			if (this.filterOpen) {
				this.closeFilter()
				return
			}
			this.draftFilters = this.state.mapFilters.slice()
			this.filterOpen = true
		},
		/* 点 chip 只改草稿，不立刻筛选 */
		toggleType(t) {
			const i = this.draftFilters.indexOf(t)
			if (i >= 0) this.draftFilters.splice(i, 1)
			else this.draftFilters.push(t)
		},
		clearDraft() {
			this.draftFilters.splice(0, this.draftFilters.length)
		},
		applyFilters() {
			this.state.mapFilters.splice(0, this.state.mapFilters.length, ...this.draftFilters)
			this.filterOpen = false
		},
		closeFilter() {
			this.filterOpen = false
		},
		openPoint(p) {
			state.selectedPoint = p.id
			// 新上报的点位还没有关联动物档案，避免跳到空详情页
			if (!p.animal) {
				uni.showToast({ title: '该点位暂无关联档案', icon: 'none' })
				return
			}
			uni.navigateTo({ url: '/pages/animal/animal?id=' + p.animal })
		}
	}
}
</script>

<style scoped>
.map-page { padding-bottom: 0; }
.mapbox {
	position: relative;
	height: 760rpx;
	margin: 0;
	overflow: hidden;
	background: #EFEADF;
	touch-action: none;
	user-select: none;
	cursor: grab;
}
.mapbox.dragging { cursor: grabbing; }
/* 世界层：底图、点位与我的位置都在里面，整体做 translate + scale */
.map-world {
	position: absolute;
	left: 0; top: 0;
	width: 0; height: 0;
	transform-origin: 0 0;
	will-change: transform;
	z-index: 1;
	pointer-events: none;
}
.map-world .mpin { pointer-events: auto; }
/* 底图：网格 + 道路 + 水塘（和原手绘地图同一套配色/尺寸，1:1 世界单位） */
.grid-world {
	position: absolute;
	left: -4000px; top: -4000px;
	width: 8750px; height: 8750px;
	background-image: linear-gradient(#E4DCCB 1px, transparent 1px), linear-gradient(90deg, #E4DCCB 1px, transparent 1px);
	background-size: 80px 80px;
	z-index: 0;
	pointer-events: none;
}
.road {
	position: absolute;
	background: #FFFDF8;
	border: 1px solid #E7DFCE;
	box-sizing: border-box;
	z-index: 1;
	pointer-events: none;
}
.pond {
	position: absolute;
	background: #D9E9F2;
	border-radius: 50%;
	z-index: 2;
	pointer-events: none;
}
.filter-bar { position: absolute; left: 20rpx; right: 20rpx; top: 20rpx; display: flex; align-items: center; justify-content: space-between; gap: 12rpx; z-index: 5; }
.fb { background: #FFF; border-radius: 999rpx; padding: 10rpx 24rpx; font-size: 24rpx; box-shadow: var(--shadow); }
.fb.addr { display: flex; align-items: center; gap: 6rpx; font-weight: 700; max-width: 360rpx; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.fb-pin { width: 26rpx; height: 26rpx; flex: 0 0 auto; }
.fb-right { display: flex; gap: 12rpx; }
/* 筛选按钮有选中项时点亮 */
.fb.on { background: var(--y); color: #4A3A12; font-weight: 700; box-shadow: 0 6rpx 14rpx rgba(255,179,0,.35); }
/* 筛选浮层 */
.fp-mask { position: absolute; inset: 0; z-index: 6; }
.filter-pop { position: absolute; right: 20rpx; top: 100rpx; width: 470rpx; z-index: 7; background: #FFF; border-radius: 24rpx; padding: 22rpx 24rpx 18rpx; box-shadow: 0 12rpx 32rpx rgba(74,58,30,.16); }
.fp-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16rpx; }
.fp-title { font-size: 24rpx; font-weight: 700; color: var(--text); }
.fp-clear { font-size: 22rpx; color: var(--muted); }
.fp-chips { display: flex; flex-wrap: wrap; gap: 14rpx; }
.fchip { padding: 12rpx 26rpx; border-radius: 999rpx; border: 1rpx solid var(--line); background: #FDFBF6; color: #6B6155; font-size: 24rpx; transition: all .15s; }
.fchip.on { background: linear-gradient(135deg, var(--y), var(--y2)); border-color: transparent; color: #4A3A12; font-weight: 700; box-shadow: 0 6rpx 14rpx rgba(255,179,0,.32); }
.fp-done { margin-top: 18rpx; height: 68rpx; line-height: 68rpx; text-align: center; border-radius: 999rpx; background: var(--y-soft); color: #8A6A12; font-size: 24rpx; font-weight: 700; transition: all .15s; }
/* 选了条件，完成按钮才亮起来 */
.fp-done.on { background: linear-gradient(135deg, var(--y), var(--y2)); color: #4A3A12; box-shadow: 0 8rpx 18rpx rgba(255,179,0,.38); }
/* 我的位置：呼吸圈 */
.me { position: absolute; z-index: 6; width: 40rpx; height: 40rpx; transform-origin: center; }
.me-ring { position: absolute; inset: 0; border-radius: 50%; background: rgba(75,143,214,.18); animation: mePulse 2.2s ease-out infinite; }
.me-dot { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 22rpx; height: 22rpx; border-radius: 50%; background: #4B8FD6; border: 4rpx solid #FFF; box-shadow: 0 4rpx 10rpx rgba(75,143,214,.35); }
@keyframes mePulse { 0% { transform: scale(.6); opacity: .9 } 100% { transform: scale(2.1); opacity: 0 } }
.pkm { font-size: 22rpx; color: var(--y2); flex: 0 0 auto; }
.mpin { position: absolute; z-index: 4; text-align: center; transform-origin: center; cursor: pointer; }
.pin-emoji { font-size: 52rpx; filter: drop-shadow(0 4rpx 6rpx rgba(0,0,0,.2)); }
.pin-img { width: 68rpx; height: 68rpx; display: block; filter: drop-shadow(0 4rpx 8rpx rgba(150,105,40,.2)); -webkit-user-drag: none; }
.mi-img { width: 56rpx; height: 56rpx; flex: 0 0 auto; }
/* 缩放控件：竖排白底按钮，浮在地图右上角 */
.zoom-ctrl { position: absolute; right: 24rpx; top: 108rpx; z-index: 5; display: flex; flex-direction: column; background: #FFF; border-radius: 18rpx; box-shadow: var(--shadow); overflow: hidden; }
.zbtn { width: 66rpx; height: 66rpx; line-height: 66rpx; text-align: center; font-size: 34rpx; color: #6B6155; }
.zbtn + .zbtn { border-top: 1rpx solid var(--line); }
.zbtn:active { background: var(--y-soft); }
.zreset { font-size: 30rpx; color: var(--y2); }
/* 定位到我 */
.locate-btn { position: absolute; right: 24rpx; bottom: 132rpx; z-index: 5; width: 88rpx; height: 88rpx; border-radius: 50%; background: #FFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 8rpx 20rpx rgba(74,58,30,.18); }
.locate-btn:active { background: var(--y-soft); }
.locate-btn.busy { opacity: .65; }
.locate-ico { width: 46rpx; height: 46rpx; }
.map-hint { position: absolute; left: 50%; bottom: 30rpx; transform: translateX(-50%); z-index: 3; font-size: 20rpx; color: #8C8272; background: rgba(255,255,255,.75); padding: 6rpx 18rpx; border-radius: 999rpx; white-space: nowrap; pointer-events: none; }
.bubble { position: absolute; bottom: 54rpx; left: 50%; transform: translateX(-50%); width: 280rpx; background: #FFF; border-radius: 14rpx; padding: 14rpx; font-size: 22rpx; box-shadow: var(--shadow); z-index: 6; }
.pin-report { position: absolute; right: 24rpx; bottom: 24rpx; width: 88rpx; height: 88rpx; border-radius: 50%; background: var(--y); font-size: 52rpx; line-height: 82rpx; text-align: center; z-index: 5; box-shadow: 0 8rpx 20rpx rgba(255,179,0,.4); }
.drawer { position: relative; background: #FFF; border-radius: 28rpx 28rpx 0 0; margin-top: -28rpx; padding-top: 8rpx; min-height: 500rpx; }
.handle { text-align: center; color: #D8D0C0; letter-spacing: 4rpx; font-size: 22rpx; padding: 10rpx; }
.pmtitle { font-size: 26rpx; font-weight: 700; }
.clip { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
