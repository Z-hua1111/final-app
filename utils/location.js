/**
 * 真实定位工具（桂林）
 * - 取坐标：H5 走浏览器 geolocation，App / 小程序走 uni.getLocation
 * - 逆地址解析：默认用桂林 17 个区县中心点就近匹配（离线可用、无需 key）
 *   如果填了 TENCENT_KEY，会额外拿到街道级地址（H5 走 JSONP 绕开跨域）
 */

// 腾讯位置服务 key（可选）。填了才能拿到「XX 路 XX 号」级别的地址。
// 申请地址：https://lbs.qq.com/dev/console/key/manage
export const TENCENT_KEY = ''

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

/**
 * 逆地址解析：坐标 → 「桂林市七星区」
 * 只依赖离线表，不联网，所以断网也能出结果
 */
export function resolveAddress(lat, lng) {
	const d = nearestDistrict(lat, lng)
	// 落在桂林辖区内（区县中心 60km 内）就报区县，否则用最近城市兜底
	if (d && d.km <= 60) {
		return { label: '桂林市' + d.name, city: '桂林市', district: d.name, inService: true, km: d.km }
	}
	const c = nearestCity(lat, lng)
	return { label: c.name, city: c.name, district: '', inService: c.name === '桂林市', km: c.km }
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
	const addr = resolveAddress(coords.lat, coords.lng)
	const result = { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy, ...addr, fromCache: false }
	writeCache(result)
	return result
}

/** 手动选区域用 */
export function districtOptions() {
	return GUILIN_DISTRICTS.map((d) => '桂林市' + d.name)
}
