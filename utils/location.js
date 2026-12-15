/**
 * 真实定位工具（全国市/区县级逆地址解析）
 * - 取坐标：H5 走浏览器 geolocation，App / 小程序走 uni.getLocation
 * - 逆地址解析：优先在线（BigDataCloud 免 key 逆地理编码，能定位到全国任意区县），
 *   网络不可用时自动回退到内置的全国区县中心点离线表，断网也能显示到区县级
 */
import chinaDivisions from './china-divisions.js'

/** 桂林市 17 个区县中心点（gcj02） */
export const GUILIN_DISTRICTS = [
	{ name: '秀峰区', lat: 25.2811, lng: 110.2885 },
	{ name: '叠彩区', lat: 25.3145, lng: 110.3026 },
	{ name: '象山区', lat: 25.2423, lng: 110.2854 },
	{ name: '七星区', lat: 25.2532, lng: 110.3254 },
	{ name: '雁山区', lat: 25.1015, lng: 110.3052 },
	{ name: '临桂区', lat: 25.2384, lng: 110.1979 },
	{ name: '阳朔县', lat: 24.7781, lng: 110.4963 },
	{ name: '灵川县', lat: 25.4083, lng: 110.3257 },
	{ name: '全州县', lat: 25.9294, lng: 111.0727 },
	{ name: '兴安县', lat: 25.6113, lng: 110.6716 },
	{ name: '永福县', lat: 24.9801, lng: 109.9830 },
	{ name: '荔浦市', lat: 24.4885, lng: 110.3953 },
	{ name: '平乐县', lat: 24.6335, lng: 110.6433 },
	{ name: '恭城瑶族自治县', lat: 24.8318, lng: 110.8284 },
	{ name: '灌阳县', lat: 25.4896, lng: 111.1609 },
	{ name: '龙胜各族自治县', lat: 25.7964, lng: 110.0113 },
	{ name: '资源县', lat: 26.0426, lng: 110.6527 }
]

/** 全国主要城市中心点，用于「不在桂林」时的兜底显示 */
const CITIES = [
	{ name: '桂林市', lat: 25.2736, lng: 110.2900 },
	{ name: '南宁市', lat: 22.8170, lng: 108.3665 },
	{ name: '柳州市', lat: 24.3255, lng: 109.4155 },
	{ name: '梧州市', lat: 23.4769, lng: 111.2791 },
	{ name: '北海市', lat: 21.4733, lng: 109.1193 },
	{ name: '广州市', lat: 23.1291, lng: 113.2644 },
	{ name: '深圳市', lat: 22.5431, lng: 114.0579 },
	{ name: '长沙市', lat: 28.2282, lng: 112.9388 },
	{ name: '贵阳市', lat: 26.6477, lng: 106.6302 },
	{ name: '北京市', lat: 39.9042, lng: 116.4074 },
	{ name: '上海市', lat: 31.2304, lng: 121.4737 },
	{ name: '杭州市', lat: 30.2741, lng: 120.1551 },
	{ name: '成都市', lat: 30.5723, lng: 104.0665 },
	{ name: '重庆市', lat: 29.5630, lng: 106.5516 },
	{ name: '武汉市', lat: 30.5928, lng: 114.3055 },
	{ name: '西安市', lat: 34.3416, lng: 108.9402 },
	{ name: '郑州市', lat: 34.7466, lng: 113.6254 },
	{ name: '南京市', lat: 32.0603, lng: 118.7969 },
	{ name: '天津市', lat: 39.0842, lng: 117.2010 },
	{ name: '昆明市', lat: 24.8801, lng: 102.8329 },
	{ name: '福州市', lat: 26.0745, lng: 119.2965 },
	{ name: '厦门市', lat: 24.4798, lng: 118.0894 },
	{ name: '海口市', lat: 20.0442, lng: 110.1999 }
]

/** 桂林市域范围（用于把真实坐标换算成地图百分比） */
export const GUILIN_BOX = { minLng: 109.90, maxLng: 110.65, minLat: 24.60, maxLat: 26.10 }

const CACHE_KEY = 'xq_location_cache'
const CACHE_TTL = 10 * 60 * 1000

/** 两点球面距离（km） */
export function distanceKm(lat1, lng1, lat2, lng2) {
	const R = 6371
	const rad = Math.PI / 180
	const dLat = (lat2 - lat1) * rad
	const dLng = (lng2 - lng1) * rad
	const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2
	return 2 * R * Math.asin(Math.sqrt(a))
}

/** WGS84（浏览器原生）转 GCJ02（国标地图坐标） */
export function wgs84ToGcj02(lat, lng) {
	if (outOfChina(lat, lng)) return { lat, lng }
	const a = 6378245.0, ee = 0.00669342162296594323
	let dLat = transformLat(lng - 105.0, lat - 35.0)
	let dLng = transformLng(lng - 105.0, lat - 35.0)
	const radLat = lat / 180.0 * Math.PI
	let magic = Math.sin(radLat)
	magic = 1 - ee * magic * magic
	const sqrtMagic = Math.sqrt(magic)
	dLat = (dLat * 180.0) / ((a * (1 - ee)) / (magic * sqrtMagic) * Math.PI)
	dLng = (dLng * 180.0) / (a / sqrtMagic * Math.cos(radLat) * Math.PI)
	return { lat: lat + dLat, lng: lng + dLng }
}

function outOfChina(lat, lng) {
	return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271
}
function transformLat(x, y) {
	let r = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
	r += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0
	r += (20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin(y / 3.0 * Math.PI)) * 2.0 / 3.0
	r += (160.0 * Math.sin(y / 12.0 * Math.PI) + 320 * Math.sin(y * Math.PI / 30.0)) * 2.0 / 3.0
	return r
}
function transformLng(x, y) {
	let r = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
	r += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0
	r += (20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin(x / 3.0 * Math.PI)) * 2.0 / 3.0
	r += (150.0 * Math.sin(x / 12.0 * Math.PI) + 300.0 * Math.sin(x / 30.0 * Math.PI)) * 2.0 / 3.0
	return r
}

/** 给任意 Promise 加硬超时，保证一定会结算，界面不会卡在「定位中」 */
function withTimeout(promise, ms, msg) {
	return new Promise((resolve, reject) => {
		let settled = false
		const timer = setTimeout(() => {
			if (settled) return
			settled = true
			reject(new Error(msg))
		}, ms)
		promise.then((v) => {
			if (settled) return
			settled = true
			clearTimeout(timer)
			resolve(v)
		}).catch((e) => {
			if (settled) return
			settled = true
			clearTimeout(timer)
			reject(e)
		})
	})
}

/** 取当前坐标，统一返回 gcj02 */
export function getCoords(options = {}) {
	const timeout = options.timeout || 8000
	const highAccuracy = options.highAccuracy !== false
	const task = new Promise((resolve, reject) => {
		try {
			// #ifdef H5
			if (typeof navigator !== 'undefined' && navigator.geolocation) {
				if (typeof window !== 'undefined' && window.isSecureContext === false) {
					reject(new Error('浏览器定位需要 https 或 localhost 环境打开'))
					return
				}
				navigator.geolocation.getCurrentPosition(
					(pos) => {
						// 坐标解析放在 try 里，出错也要 reject，不能让 Promise 悬着
						try {
							const g = wgs84ToGcj02(pos.coords.latitude, pos.coords.longitude)
							resolve({ lat: g.lat, lng: g.lng, accuracy: pos.coords.accuracy })
						} catch (e) {
							reject(e)
						}
					},
					(err) => reject(new Error(geoErrText(err))),
					{ enableHighAccuracy: highAccuracy, timeout, maximumAge: 60000 }
				)
				return
			}
			// #endif
			uni.getLocation({
				type: 'gcj02',
				isHighAccuracy: highAccuracy,
				highAccuracyExpireTime: timeout,
				success: (res) => resolve({ lat: res.latitude, lng: res.longitude, accuracy: res.accuracy }),
				fail: (err) => reject(new Error(uniErrText(err)))
			})
		} catch (e) {
			reject(e)
		}
	})
	return withTimeout(task, timeout + 2500, '定位超时，请检查定位权限')
}

function geoErrText(err) {
	const code = err && err.code
	if (code === 1) return '定位权限被拒绝，请在浏览器允许获取位置'
	if (code === 2) return '暂时无法获取位置信号，稍后再试'
	if (code === 3) return '定位超时，稍后再试'
	return (err && err.message) || '定位失败'
}
function uniErrText(err) {
	const msg = (err && (err.errMsg || err.message)) || ''
	if (/deny|auth|权限/i.test(msg)) return '定位权限被拒绝，请在系统设置中允许'
	if (/timeout/i.test(msg)) return '定位超时，稍后再试'
	return msg || '定位失败'
}

/** 最近的桂林区县 */
export function nearestDistrict(lat, lng) {
	let best = null
	GUILIN_DISTRICTS.forEach((d) => {
		const km = distanceKm(lat, lng, d.lat, d.lng)
		if (!best || km < best.km) best = { ...d, km }
	})
	return best
}

/** 最近的全国主要城市 */
export function nearestCity(lat, lng) {
	let best = null
	CITIES.forEach((c) => {
		const km = distanceKm(lat, lng, c.lat, c.lng)
		if (!best || km < best.km) best = { ...c, km }
	})
	return best
}

/** 全国区县中心点（首次用到时才展开，避免启动时做无谓计算） */
let divisionPoints = null
function getDivisionPoints() {
	if (divisionPoints) return divisionPoints
	const points = []
	chinaDivisions.forEach((row) => {
		const [city, district, lng, lat] = row
		if (typeof lng !== 'number' || typeof lat !== 'number') return
		points.push({ city, district, lng, lat, cos: Math.cos(lat * Math.PI / 180) })
	})
	divisionPoints = points
	return points
}

/** 全国范围内最近的区县（用等距圆柱投影近似，够区县级判定用） */
export function nearestDivision(lat, lng) {
	let best = null
	let bestD = Infinity
	const points = getDivisionPoints()
	for (let i = 0; i < points.length; i++) {
		const p = points[i]
		const dx = (p.lng - lng) * p.cos
		const dy = p.lat - lat
		const d = dx * dx + dy * dy
		if (d < bestD) { bestD = d; best = p }
	}
	if (!best) return null
	return {
		city: best.city,
		district: best.district,
		label: best.city + best.district,
		lat: best.lat,
		lng: best.lng,
		km: Math.sqrt(bestD) * 111.32
	}
}

/**
 * 离线逆地址解析：坐标 → 「市 + 区县」
 * 只依赖内置表，不联网，断网也能出结果（位置按最近的区县中心点判断）
 */
export function resolveAddress(lat, lng) {
	const near = nearestDivision(lat, lng)
	if (near && near.label) {
		return {
			label: near.label,
			city: near.city,
			district: near.district,
			inService: near.city === '桂林市',
			km: near.km,
			source: 'offline'
		}
	}
	// 兜底：内置表异常时用原来的桂林/主要城市逻辑
	const d = nearestDistrict(lat, lng)
	if (d && d.km <= 60) {
		return { label: '桂林市' + d.name, city: '桂林市', district: d.name, inService: true, km: d.km, source: 'offline' }
	}
	const c = nearestCity(lat, lng)
	return { label: c.name, city: c.name, district: '', inService: c.name === '桂林市', km: c.km, source: 'offline' }
}

/** 把 BigDataCloud 返回的行政层级整理成「市 + 区县」，只精确到区县级 */
function parseBigDataCloud(j) {
	if (!j || !j.countryCode) return null
	if (j.countryCode !== 'CN') {
		const city = String(j.city || '').trim()
		const loc = String(j.locality || '').trim()
		const label = city && loc && loc !== city ? city + loc : (city || loc)
		return label ? { label, city: city || loc, district: '', inService: false, source: 'online' } : null
	}

	const admins = (j.localityInfo && j.localityInfo.administrative) || []
	let province = ''
	let city = ''
	let district = ''
	admins.forEach((a) => {
		if (!a || !a.name || a.name === '中华人民共和国') return
		const code = String(a.chinaAdminCode || '').replace(/\s+/g, '')
		if (code.length === 2) { if (!province) province = a.name }
		else if (code.length === 4) { if (!city) city = a.name }
		else if (code.length === 6) {
			if (code.slice(2) === '0000') { if (!province) province = a.name }
			else if (code.slice(4) === '00') { if (!city) city = a.name }
			else if (!district) district = a.name
		}
		// 9 位及以上是街道/镇，不展示
	})

	const rawCity = String(j.city || '').trim()
	const rawLoc = String(j.locality || '').trim()
	const isTown = /(街道|镇|乡|苏木)$/.test(rawLoc)
	// 特别行政区没有行政代码，直接取 locality（如 油尖旺区）；镇/街道不要
	if (!district && rawLoc && !isTown && rawLoc !== rawCity && rawLoc !== province) district = rawLoc
	if (!city) {
		if (province === '北京市' || province === '天津市' || province === '上海市' || province === '重庆市') city = province
		else if (rawCity && rawCity !== district) city = rawCity
	}

	const label = (city + district) || district || city || rawCity || province || rawLoc
	if (!label) return null
	return {
		label,
		city: city || province,
		district,
		inService: city === '桂林市',
		source: 'online'
	}
}

/** 在线逆地址解析：BigDataCloud（免 key、支持跨域），4 秒超时 */
async function onlineReverseGeocode(lat, lng) {
	const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' +
		encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lng) + '&localityLanguage=zh-Hans'

	// #ifdef H5
	if (typeof fetch !== 'function') throw new Error('当前环境不支持在线逆地理编码')
	const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
	const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null
	try {
		const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
		if (!res.ok) throw new Error('逆地理编码请求失败：' + res.status)
		const addr = parseBigDataCloud(await res.json())
		if (!addr) throw new Error('未解析到区县地址')
		return addr
	} finally {
		if (timer) clearTimeout(timer)
	}
	// #endif

	// #ifndef H5
	return new Promise((resolve, reject) => {
		uni.request({
			url,
			method: 'GET',
			timeout: 4000,
			success: (res) => {
				try {
					const addr = parseBigDataCloud(res.data)
					if (addr) resolve(addr)
					else reject(new Error('未解析到区县地址'))
				} catch (e) {
					reject(e)
				}
			},
			fail: (err) => reject(new Error((err && err.errMsg) || '逆地理编码失败'))
		})
	})
	// #endif
}

/** 逆地址解析主入口：在线优先，失败自动回退离线表 */
export async function reverseGeocode(lat, lng) {
	try {
		const online = await onlineReverseGeocode(lat, lng)
		if (online && online.label) return { ...online, lat, lng }
	} catch (e) {
		// 网络不通、被限流或返回异常时静默回退
	}
	return { ...resolveAddress(lat, lng), lat, lng }
}

/** 真实坐标 → 假地图上的百分比坐标（超出桂林范围时贴边，保证点位不丢） */
export function toMapPercent(lat, lng) {
	const b = GUILIN_BOX
	const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
	const x = clamp(lng, b.minLng, b.maxLng)
	const y = clamp(lat, b.minLat, b.maxLat)
	return {
		x: Math.round(((x - b.minLng) / (b.maxLng - b.minLng)) * 100),
		y: Math.round((1 - (y - b.minLat) / (b.maxLat - b.minLat)) * 100)
	}
}

/** 百分比坐标之间的距离估算（km），给假地图的「按距离排序」用 */
export function percentDistanceKm(a, b) {
	if (!a || !b) return null
	const b2 = GUILIN_BOX
	const lngSpan = (b2.maxLng - b2.minLng) * 111 * Math.cos(25.27 * Math.PI / 180)
	const latSpan = (b2.maxLat - b2.minLat) * 111
	const dx = (a.x - b.x) / 100 * lngSpan
	const dy = (a.y - b.y) / 100 * latSpan
	return Math.sqrt(dx * dx + dy * dy)
}

export function readCache(maxAge = CACHE_TTL) {
	try {
		const c = uni.getStorageSync(CACHE_KEY)
		if (c && c.ts && Date.now() - c.ts < maxAge) return c
	} catch (e) { /* 忽略缓存异常 */ }
	return null
}

export function writeCache(data) {
	try { uni.setStorageSync(CACHE_KEY, { ...data, ts: Date.now() }) } catch (e) { /* 忽略 */ }
}

/**
 * 主入口：定位 + 解析地址
 * @returns {Promise<{lat,lng,accuracy,label,city,district,inService,km,fromCache}>}
 */
export async function locate(options = {}) {
	const cache = readCache(options.maxAge)
	if (cache && !options.force) return { ...cache, fromCache: true }

	const coords = await getCoords(options)
	const addr = await reverseGeocode(coords.lat, coords.lng)
	const result = { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy, ...addr, fromCache: false }
	writeCache(result)
	return result
}

/**
 * 监听位置变化（目前 H5 走 geolocation.watchPosition）
 * 回调配节：位移超过 300m 且距上次上报 60s 以上才触发，避免原地抖动反复解析
 * @returns {Function} 取消监听
 */
export function startPositionWatch(onMove) {
	// #ifdef H5
	if (typeof navigator === 'undefined' || !navigator.geolocation) return () => {}
	let lastLat = null
	let lastLng = null
	let lastAt = 0
	const id = navigator.geolocation.watchPosition(
		(pos) => {
			try {
				const g = wgs84ToGcj02(pos.coords.latitude, pos.coords.longitude)
				const now = Date.now()
				if (lastLat !== null) {
					const moved = distanceKm(lastLat, lastLng, g.lat, g.lng)
					if (moved < 0.3 && now - lastAt < 60000) return
				}
				lastLat = g.lat
				lastLng = g.lng
				lastAt = now
				onMove({ lat: g.lat, lng: g.lng, accuracy: pos.coords.accuracy })
			} catch (e) { /* 忽略单次坐标异常 */ }
		},
		() => {},
		{ enableHighAccuracy: true, maximumAge: 30000, timeout: 30000 }
	)
	return () => { try { navigator.geolocation.clearWatch(id) } catch (e) { /* 忽略 */ } }
	// #endif

	// #ifndef H5
	return () => {}
	// #endif
}

/** 手动选区域用 */
export function districtOptions() {
	return GUILIN_DISTRICTS.map((d) => '桂林市' + d.name)
}
