/**
 * 星栖 App 全局状态
 * 数据来自界面 demo3.0，先用本地模拟数据跑通界面，后续替换为接口请求。
 */

import { reactive } from 'vue'
import { fetchAnimals, fetchPoints, fetchArticles, fetchCourses, fetchMyFavorites } from '@/utils/api.js'
import { locate, reverseGeocode, writeCache, distanceKm, startPositionWatch } from '@/utils/location.js'
import { conversations } from '@/utils/chat.js'

/* ============ 动物档案 ============ */
export const animals = [
	{ id: 'a1', name: '小橘', emoji: '🐱', cover: '/static/pets/a1.jpg', bg: 'linear-gradient(135deg,#FFE0A3,#FFC966)', type: '猫', age: '3个月', gender: '公', fur: '橘白', temper: '亲人活泼', status: '待领养', loc: '七星区 · 七星路社区', finder: '志愿者 阿琳', found: '2026-11-12', org: '星栖社区救助站', desc: '车棚下发现，右后腿轻微擦伤，已就医处理，由志愿者临时寄养，性格亲人适合家庭领养。',
		timeline: [
			{ d: '11-12', t: '发现上报', x: '居民王女士在车棚下发现，一键紧急速报，自动定位。' },
			{ d: '11-12', t: '志愿者接单', x: '志愿者阿琳接单，建立数字档案，初步检查轻微擦伤。' },
			{ d: '11-13', t: '就医记录', x: '合作宠物医院清创包扎，费用已由物资基金承担。' },
			{ d: '11-18', t: '疫苗驱虫', x: '完成首针猫三联与体内外驱虫。' },
			{ d: '11-23', t: '上架领养', x: '伤愈，状态更新为待领养。' }
		] },
	{ id: 'a2', name: '豆豆', emoji: '🐶', cover: '/static/pets/a2.jpg', bg: 'linear-gradient(135deg,#F5E6C8,#DCC49A)', type: '狗', age: '1岁', gender: '母', fur: '浅棕', temper: '温顺', status: '医疗中', loc: '雁山区 · 师大南门', finder: '高校爱宠社', found: '2026-11-20', org: '高校爱宠社团', desc: '前爪受伤正在住院观察，暂不开放领养，已发起笼子与狗粮物资求助。',
		timeline: [
			{ d: '11-20', t: '定点上报', x: '地图定点上报，标记紧急等级高。' },
			{ d: '11-20', t: '接单转运', x: '志愿者接送至合作医院。' },
			{ d: '11-21', t: '就医记录', x: '前爪骨裂打石膏，预计四周恢复。' },
			{ d: '11-25', t: '物资求助', x: '发起笼子与狗粮缺口，已收到 3 份捐赠。' }
		] },
	{ id: 'a3', name: '芝麻', emoji: '🐈‍⬛', cover: '/static/pets/a3.jpg', bg: 'linear-gradient(135deg,#D8D2C6,#AFA79A)', type: '猫', age: '2岁', gender: '公', fur: '黑色', temper: '慢热', status: 'TNR 完成', loc: '七星区 · 垃圾站旁', finder: '志愿者 老陈', found: '2026-10-08', org: '星栖社区救助站', desc: '固定投喂点常驻猫，已完成 TNR 剪耳标记，术后恢复良好，已原址放归。',
		timeline: [
			{ d: '10-08', t: '发现上报', x: '投喂点巡查上报，标记 TNR 待抓捕。' },
			{ d: '10-11', t: '诱捕成功', x: '诱捕笼安全捕获，转运医院。' },
			{ d: '10-12', t: 'TNR 绝育', x: '完成绝育，左耳剪耳标记。' },
			{ d: '10-16', t: '术后静养', x: '观察恢复良好。' },
			{ d: '10-20', t: '放归', x: '原址放归，持续投喂观察。' }
		] },
	{ id: 'a4', name: '团子', emoji: '🐰', cover: '/static/pets/a4.png', bg: 'linear-gradient(135deg,#F6E3E8,#E7BFCB)', type: '其他', age: '6个月', gender: '母', fur: '白色', temper: '安静', status: '待领养', loc: '秀峰区 · 榕湖社区', finder: '居民 李女士', found: '2026-11-24', org: '星栖社区救助站', desc: '从弃养纸箱中救出，健康状态良好，已完成基础体检与驱虫。',
		timeline: [
			{ d: '11-24', t: '紧急上报', x: '垃圾桶旁发现被遗弃幼兔。' },
			{ d: '11-24', t: '接单救助', x: '志愿者接单带回寄养。' },
			{ d: '11-25', t: '基础体检', x: '体检健康，完成驱虫。' },
			{ d: '11-26', t: '上架领养', x: '档案录入完成，开放申请。' }
		] },
	{ id: 'a5', name: '大黄', emoji: '🐕', cover: '/static/pets/a5-v2.jpg', bg: 'linear-gradient(135deg,#F9E2B6,#E8C373)', type: '狗', age: '4岁', gender: '公', fur: '土黄', temper: '稳重', status: '放归', loc: '象山区 · 漓江绿地', finder: '救助站', found: '2026-09-15', org: '星栖社区救助站', desc: '长期流浪，完成 TNR 后原址放归，由固定投喂点持续照看。',
		timeline: [
			{ d: '09-15', t: '救助站接收', x: '人流大区域转运观察。' },
			{ d: '09-22', t: 'TNR 绝育', x: '绝育 + 剪耳标记。' },
			{ d: '10-01', t: '放归', x: '江边定点放归，建立投喂点。' }
		] }
]

/* ============ 地图点位 ============ */
export const points = [
	{ id: 'p1', x: 24, y: 36, emoji: '🚨', color: '#E8604C', type: '紧急求助', title: '受伤猫咪上报点', desc: '七星路车棚下橘猫后腿擦伤，已接单。', contact: '王女士 138****2210', animal: 'a1' },
	{ id: 'p2', x: 62, y: 22, emoji: '🥣', color: '#F59331', type: '固定投喂点', title: '投喂点 · 师大南门', desc: '每日 18:00 投喂，4 只猫稳定活动。', contact: '高校爱宠社', animal: 'a3' },
	{ id: 'p3', x: 78, y: 58, emoji: '🏥', color: '#4B8FD6', type: '救助站', title: '合作宠物医院', desc: '救助优惠价，已接诊 12 例。', contact: '0773-8888****', animal: 'a2' },
	{ id: 'p4', x: 40, y: 70, emoji: '🏠', color: '#4B8FD6', type: '救助站', title: '星栖社区救助站', desc: '寄养 8 只，缺猫粮 20kg、笼子 3 个。', contact: '志愿者 老陈', animal: 'a4' },
	{ id: 'p5', x: 16, y: 60, emoji: '✂️', color: '#E8604C', type: 'TNR 待抓捕', title: 'TNR 待抓捕点', desc: '垃圾站旁 2 只未绝育猫，周末诱捕。', contact: '志愿者 阿琳', animal: 'a3' },
	{ id: 'p6', x: 86, y: 40, emoji: '🐾', color: '#3FA269', type: '待领养', title: '待领养展示点', desc: '周末领养日，3 只猫狗可互动。', contact: '社区居委会', animal: 'a5' }
]

/* ============ 物资互助 ============ */
export const needs = [
	{ id: 'n1', title: '碘伏 + 纱布', qty: '各 5 份', loc: '七星路救助点', urgent: true, who: '志愿者 阿琳', time: '10 分钟前', status: '待对接' },
	{ id: 'n2', title: '幼猫奶粉', qty: '2 罐', loc: '社区救助站', urgent: false, who: '救助站 老陈', time: '2 小时前', status: '已对接' },
	{ id: 'n3', title: '笼子（大号）', qty: '3 个', loc: '师大南门', urgent: true, who: '高校爱宠社', time: '昨天', status: '待对接' }
]
export const donates = [
	{ id: 'd1', title: '猫粮 10kg', qty: '1 袋', loc: '七星区 · 七星路', who: '居民 李女士', time: '1 小时前', status: '可自取' },
	{ id: 'd2', title: '旧猫窝', qty: '2 件', loc: '秀峰区 · 榕湖社区', who: '志愿者 小周', time: '昨天', status: '可自取' }
]
export const ledger = [
	{ t: '11-26', n: '猫粮 10kg', io: '入库', from: '居民 李女士' },
	{ t: '11-25', n: '碘伏 5 份', io: '出库', from: '→ 七星路救助点' },
	{ t: '11-24', n: '笼子 2 个', io: '入库', from: '高校爱宠社' }
]

/* ============ 消息 / 公告 ============ */
export const messages = [
	{ id: 'm1', icon: '/static/icons/report.svg', type: '上报接单', title: '你的上报已被志愿者接单', desc: '「受伤猫咪上报点」已由志愿者阿琳接单。', time: '10 分钟前' },
	{ id: 'm2', icon: '/static/icons/heart.svg', type: '领养进度', title: '领养申请进入回访阶段', desc: '你对小橘的领养申请已通过初审。', time: '2 小时前' },
	{ id: 'm3', icon: '/static/icons/package.svg', type: '物资到账', title: '捐赠物资已确认入库', desc: '你捐赠的猫粮已由社区救助站签收。', time: '昨天' }
]
export const notices = [
	{ t: '线下领养日 · 本周六 14:00', d: '七星区七星路社区活动中心，3 只猫狗现场互动，欢迎围观。' },
	{ t: '冬季 TNR 行动启动', d: '面向七星区 5 个固定投喂点，招募志愿者与诱捕笼。' },
	{ t: '平台公约更新', d: '领养需签署公约并配合 1 周 / 1 月 / 3 月回访，降低二次弃养。' }
]

/* ============ 科普内容 ============ */
export const articles = [
	{ t: '盲目投喂的公共危害', s: '定点、定时、适量，才是真正负责。', b: '很多人投喂流浪动物是出于善意，但如果缺少规划，善意也可能变成公共负担。食物残留、粪便和气味容易聚集在楼道、小区、停车场或商铺附近，吸引蚊虫和鼠类，长期下来会影响卫生环境，也容易引发邻里矛盾。\n\n流浪动物长期聚集后，彼此接触增多，打架、受伤、寄生虫和传染病的风险也会上升。食物来源不稳定时，动物还可能为争夺食物发生冲突；投喂点如果靠近车道、商铺出入口或儿童活动区域，也容易出现受惊逃跑、交通事故等安全隐患。\n\n科学投喂不等于随意喂饱，而应做到定点、定时、适量、记录和清理。选择远离住户门窗、车道和儿童活动区的固定点位；在相对固定的时间投喂，避免长期留食；根据动物数量控制份量，当天清理剩余食物和餐具；记录投喂时间、动物数量和健康状况，便于志愿者和救助站持续跟进。\n\n更重要的是配合 TNR（诱捕—绝育—剪耳—放归）。只有控制繁殖、减少新生流浪动物数量，同时为已放归动物提供稳定可控的照顾，投喂才能真正减少流浪动物数量、降低公共风险，也让这份善意更可持续。' },
	{ t: '流浪动物伤人风险如何降低', s: '保持距离、不徒手接触。', b: '遇到流浪猫狗应保持距离，不要直视、尖叫或奔跑。若被抓咬，立即用肥皂水冲洗伤口 15 分钟并就医接种疫苗。儿童尤其需要科普。' },
	{ t: 'TNR 相比抓捕安乐的人道优势', s: '诱捕—绝育—剪耳—放归。', b: 'TNR 通过绝育阻断繁殖链，剪耳标记避免重复捕捉。完整流程包括诱捕、绝育、剪耳、静养、原址放归与观察，每一步都应在档案中留痕。' }
]
export const courses = [
	{ t: '科学投喂 5 步法', e: '🥣', d: '定点 · 定时 · 适量 · 清理 · 记录' },
	{ t: 'TNR 完整流程', e: '✂️', d: '诱捕 → 绝育 → 剪耳 → 静养 → 放归' },
	{ t: '外伤基础急救', e: '🩹', d: '止血 · 清创 · 固定 · 送医' },
	{ t: '疫苗驱虫知识', e: '💉', d: '幼年免疫与定期驱虫' }
]

/* ============ 问卷题库 ============ */
export const sceneQs = [
	{ q: '合租室友不同意养猫，你该怎么办？', o: ['偷偷养', '尊重室友，暂缓或换住处', '放公共区域'], a: 1 },
	{ q: '搬家后房子不让养宠物，你会？', o: ['送救助站或找可靠新主人', '弃养在原小区', '寄养后不再过问'], a: 0 },
	{ q: '月入 2000，养猫月花 300-500，你判断？', o: ['没压力可养多只', '预算偏紧需留应急金', '先养再说'], a: 1 },
	{ q: '每天工作 12 小时想养狗，你怎么安排？', o: ['狗狗自己在家就好', '评估陪伴时间，暂缓或选更独立的', '找家人帮忙就不用考虑'], a: 1 }
]
export const quizSet = {
	rent: [
		{ q: '居住状态？', o: ['整租允许养宠', '合租需室友同意', '不确定'] },
		{ q: '宠物月预算？', o: ['300 以下', '300-800', '800 以上'] },
		{ q: '房东临时要求清退宠物？', o: ['优先安置好动物', '先寄养再想办法', '直接弃养'] },
		{ q: '同住人是否同意？', o: ['全部同意', '部分同意', '未沟通'] }
	],
	student: [
		{ q: '住宿条件？', o: ['宿舍禁止养宠', '校外租房允许', '住家里'] },
		{ q: '毕业异地如何安排？', o: ['带身边或委托亲友', '寄养后持续跟进', '留在原地'] },
		{ q: '每月宠物预算？', o: ['100 以下', '100-300', '300 以上'] },
		{ q: '每日陪伴时间？', o: ['少于 1 小时', '1-3 小时', '3 小时以上'] }
	],
	owner: [
		{ q: '自有住房允许养宠？', o: ['允许', '需确认小区规定', '不确定'] },
		{ q: '了解疫苗绝育必要性？', o: ['了解并愿意', '听说过', '不了解'] },
		{ q: '每年医疗应急预算？', o: ['未考虑', '1000-3000', '3000 以上'] },
		{ q: '家人态度？', o: ['一致同意', '需要沟通', '有人反对'] }
	]
}

/* ============ 运行时状态（对应 demo 的 S） ============ */
// 用 reactive 包一层：store 里的函数（定位、消息已读等）直接改 state 也能触发界面更新
export const state = reactive({
	loggedIn: false,
	guideSeen: false,
	role: 'guest', // guest / volunteer / org / admin
	auth: 'none',
	user: null,     // 登录用户 { id, phone, nickname, avatar, role }
	token: '',      // 登录令牌
	city: '',               // 定位结果（市+区县，如「桂林市灵川县」）；未定位前为空
	locState: 'idle',        // idle | locating | ok | fail
	locLabel: '',            // 完整地址文案
	locMsg: '',              // 定位失败原因 / 精度提示
	locAt: 0,                // 最近一次成功定位的时间戳
	lat: null,
	lng: null,
	locAccuracy: null,
	town: '',                // 区县名
	msgUnread: messages.filter((m) => !m.read).length, // 未读消息数，首页铃铛红点用
	chatUnread: 0, // 在线会话未读总数，首页聊天气泡红点用（后端拉取）
	fav: [],
	noticeIdx: 0,
	mapFilters: [],
	selectedPoint: 'p1',
	reportMode: 'full',
	supplyTab: 'need',
	eduTab: 'animation',
	adoptType: '全部',
	needList: needs.slice(),
	donateList: donates.slice()
})

/* ============ 工具方法 ============ */
export function findAnimal(id) {
	return animals.find(a => a.id === id) || animals[0]
}

export function statusClass(status) {
	if (status === '待领养') return 'g'
	if (['紧急', '医疗中', '待救助', '救助中'].includes(status)) return 'r'
	if (['放归', 'TNR 完成', '已领养'].includes(status)) return 'b'
	return 'y'
}

export function toast(msg) {
	// #ifdef APP-PLUS || H5
	uni.showToast({ title: msg, icon: 'none' })
	// #endif
}

/* ============ 定位 ============ */
let locatingPromise = null
let watchStarted = false
let watchBusy = false
let watchLast = null
let watchLastAt = 0

/** 把一次定位结果写入全局 state */
function applyLocResult(r, keepAt) {
	state.lat = r.lat
	state.lng = r.lng
	state.locAccuracy = r.accuracy || state.locAccuracy || null
	state.city = r.label || state.city || ''
	state.town = r.district || ''
	state.locLabel = r.label || state.city || ''
	state.locState = 'ok'
	if (!keepAt) state.locAt = Date.now()
	state.locMsg = r.inService ? '' : '当前位置不在桂林服务范围内'
}

/**
 * 真实定位，结果写入全局 state
 * @param {Boolean} force 忽略缓存，强制重新定位
 */
export function locateMe(force = false) {
	if (locatingPromise) return locatingPromise
	state.locState = 'locating'
	state.locMsg = ''
	locatingPromise = locate({ force })
		.then((r) => {
			applyLocResult(r)
			return r
		})
		.catch((e) => {
			state.locMsg = e.message || '定位失败'
			if (state.locAt > 0) {
				// 之前定位成功过：临时失败保留旧位置，界面不闪回默认值
				state.locState = 'ok'
			} else {
				state.locState = 'fail'
				state.city = state.city || '桂林市'
				state.town = ''
			}
			throw e
		})
		.finally(() => { locatingPromise = null })
	return locatingPromise
}

/**
 * 监听移动：位置发生明显变化时自动重新解析区县并更新显示（如 七星区 → 灵川县）
 * 多次调用只会启动一次监听
 */
export function startLocateWatch() {
	if (watchStarted) return
	watchStarted = true
	if (state.lat) watchLast = { lat: state.lat, lng: state.lng }
	startPositionWatch(async (pos) => {
		if (watchBusy) return
		const moved = watchLast ? distanceKm(watchLast.lat, watchLast.lng, pos.lat, pos.lng) : 0
		if (watchLast && moved < 0.3) return
		const now = Date.now()
		// 持续移动时限流：10 秒内且位移未超过 2km 先不重复解析
		if (now - watchLastAt < 10000 && moved < 2) return
		watchBusy = true
		watchLastAt = now
		try {
			const addr = await reverseGeocode(pos.lat, pos.lng)
			watchLast = { lat: pos.lat, lng: pos.lng }
			if (!addr || !addr.label) return
			const changed = addr.label !== state.city
			applyLocResult({ ...addr, lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy })
			writeCache({ ...addr, lat: pos.lat, lng: pos.lng, accuracy: pos.accuracy, fromCache: false })
			if (changed) console.log('[定位] 位置已自动更新：', addr.label)
		} catch (e) {
			console.warn('[定位] 自动更新失败：', e.message)
		} finally {
			watchBusy = false
		}
	})
}

/** 手动选定的区域（用户拒绝授权时的兜底） */
export function setCityManually(name) {
	state.city = name
	state.town = name.replace(/^桂林市/, '')
	state.locLabel = name
	state.locState = 'ok'
	state.locMsg = '手动选择'
}

/* ============ 消息已读 ============ */
// 已读状态持久化到本地，App 重启后不会重新变红
const MSG_READ_KEY = 'xq_msg_read_ids'

/** 从本地恢复每条消息的已读标记（App 启动时调用一次） */
export function restoreMessageRead() {
	let ids = []
	try { ids = uni.getStorageSync(MSG_READ_KEY) || [] } catch (e) {}
	messages.forEach((m) => { m.read = ids.indexOf(m.id) >= 0 })
	syncUnread()
}

/** 把当前已读的 id 写回本地 */
function persistMessageRead() {
	try {
		uni.setStorageSync(MSG_READ_KEY, messages.filter((m) => m.read).map((m) => m.id))
	} catch (e) {}
}

/** 同步未读数，首页铃铛红点跟着它走 */
export function syncUnread() {
	state.msgUnread = messages.filter((m) => !m.read).length
	return state.msgUnread
}

/**
 * 提交已读状态：持久化到本地 + 同步首页铃铛未读数。
 * 注意：具体 m.read = true 请在页面里对响应式对象赋值后再调用这里，
 * 这样当前页面的小圆点也能立即消失（绕过代理直接改原始数组不会触发视图更新）。
 */
export function commitMessageRead() {
	persistMessageRead()
	syncUnread()
}

// 在线消息是否已查看过（本地演示兜底，后端未启动时红点也能走完整流程）
const CHAT_VIEWED_KEY = 'xq_chat_viewed'

/**
 * 刷新首页聊天气泡红点。
 * 优先用后端真实未读数；后端未连接/无未读时，用本地"是否已查看"决定演示红点：
 * 没看过 → 亮 1 个红点；看过 → 熄灭。
 */
export async function syncChatUnread() {
	let backendUnread = 0
	if (state.user && state.user.id) {
		try {
			const list = await conversations(state.user.id) || []
			backendUnread = list.reduce((sum, c) => sum + (Number(c.unread) || 0), 0)
		} catch (e) {
			backendUnread = 0
		}
	}
	let viewed = false
	try { viewed = !!uni.getStorageSync(CHAT_VIEWED_KEY) } catch (e) {}
	state.chatUnread = backendUnread > 0 ? backendUnread : (viewed ? 0 : 1)
	return state.chatUnread
}

/** 标记"在线消息已查看"：本地持久化，红点熄灭且 App 重启后不再亮 */
export function markChatViewed() {
	try { uni.setStorageSync(CHAT_VIEWED_KEY, true) } catch (e) {}
	state.chatUnread = 0
}

/* ============ 后端同步 ============ */
/**
 * 数据来源标记：true 表示这一组数据已经来自后端 MySQL，false 表示还在用本地演示数据
 * 页面上可以据此显示"演示数据"角标
 */
export const online = {
	animal: false,
	point: false,
	article: false,
	course: false
}

/**
 * 从后端拉取全部数据，成功后原地替换数组内容
 * 原地替换（splice）是为了让已经 import 了这个数组的页面也能拿到新数据
 * 任何一步失败都不会抛出去，界面继续用本地演示数据
 */
export async function syncStore() {
	try {
		const [animalList, pointList, articleList, courseList] = await Promise.all([
			fetchAnimals(),
			fetchPoints(),
			fetchArticles(),
			fetchCourses()
		])
		if (animalList && animalList.length) {
			animals.splice(0, animals.length, ...animalList)
			online.animal = true
		}
		if (pointList && pointList.length) {
			points.splice(0, points.length, ...pointList)
			online.point = true
		}
		if (articleList && articleList.length) {
			articles.splice(0, articles.length, ...articleList)
			online.article = true
		}
		if (courseList && courseList.length) {
			courses.splice(0, courses.length, ...courseList)
			online.course = true
		}
		console.log('[星栖] 已从后端同步：动物', animalList.length, '点位', pointList.length, '文章', articleList.length)
		return true
	} catch (e) {
		console.warn('[星栖] 后端未连接，使用本地演示数据：', e.message)
		return false
	}
}

/* ============ 登录态 ============ */
/**
 * 登录成功后调用：写入全局 state 并缓存到本地，下次启动自动恢复
 * @param {Object} user  后端返回的用户对象 { id, phone, nickname, avatar, role }
 * @param {String} token 后端返回的令牌
 */
export function setLogin(user, token) {
	state.user = user || null
	state.token = token || ''
	state.loggedIn = !!user
	// role 为 1 表示救助站账号
	state.role = user && user.role === 1 ? 'org' : 'guest'
	try {
		uni.setStorageSync('xq_user', user)
		uni.setStorageSync('xq_token', state.token)
	} catch (e) {
		console.warn('登录状态缓存失败', e)
	}
	// 登录后立刻同步一次收藏
	loadFavorites()
}

/** 退出登录 */
export function logout() {
	state.user = null
	state.token = ''
	state.loggedIn = false
	state.role = 'guest'
	state.auth = 'none'
	state.fav = []
	try {
		uni.removeStorageSync('xq_user')
		uni.removeStorageSync('xq_token')
		uni.removeStorageSync('xq_auth')
		uni.removeStorageSync('xq_role')
	} catch (e) {}
}

/** App 启动时恢复上次的登录状态 */
export function restoreLogin() {
	try {
		const user = uni.getStorageSync('xq_user')
		const token = uni.getStorageSync('xq_token')
		if (user && user.id) {
			state.user = user
			state.token = token || ''
			state.loggedIn = true
			const savedRole = uni.getStorageSync('xq_role')
			const savedAuth = uni.getStorageSync('xq_auth')
			state.role = savedRole || (user.role === 1 ? 'org' : 'guest')
			state.auth = savedAuth || 'none'
			loadFavorites()
		}
	} catch (e) {
		console.warn('恢复登录状态失败', e)
	}
}

/** 从后端加载我的收藏，未登录则清空 */
export async function loadFavorites() {
	if (!state.user) {
		state.fav = []
		return []
	}
	try {
		const ids = await fetchMyFavorites(state.user.id)
		state.fav = ids
		return ids
	} catch (e) {
		console.warn('[星栖] 收藏读取失败：', e.message)
		return state.fav
	}
}
