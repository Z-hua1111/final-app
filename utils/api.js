/**
 * 业务接口集合
 * 每个方法失败都会抛异常，调用方需要 try/catch，失败就用本地演示数据兜底
 */
import { get, post, put, del, request } from './request.js'
import { toAnimal, toPoint, toArticle, toCourse, toSupply, toReport } from './adapt.js'

/** 把 a1 这种页面 id 还原成数据库数字 id */
function toNumId(id) {
	return Number(String(id).replace(/^a/, ''))
}

/* ---------- 动物 ---------- */
export async function fetchAnimals(status) {
	const data = (status === undefined || status === null) ? {} : { status }
	const rows = await get('/api/animals', data)
	return (rows || []).map(toAnimal)
}

export async function fetchAnimalDetail(id) {
	// id 形如 a1，取数字部分
	const numId = String(id).replace(/^a/, '')
	const row = await get('/api/animals/' + numId)
	return toAnimal(row)
}

/* ---------- 地图点位 ---------- */
export async function fetchPoints(type) {
	const data = type ? { type } : {}
	const rows = await get('/api/points', data)
	return (rows || []).map(toPoint)
}

export async function createPoint(point) {
	const row = await post('/api/points', point)
	return toPoint(row)
}

/** 我上报过的点位 */
export async function fetchMyReports(userId) {
	const rows = await get('/api/points/mine', { userId })
	return (rows || []).map(toReport)
}

/** 全部用户上报的点位（管理台审核用），带数据库原始 id 和 animalId */
export async function fetchReportedPoints() {
	const rows = await get('/api/points/reported')
	return (rows || []).map(r => ({ ...toPoint(r), rawId: r.id, animalId: r.animalId, userId: r.userId, time: r.createTime }))
}

/** 把点位挂到动物档案上；animalId 传 null 表示解除关联 */
export async function bindPointAnimal(pointId, animalId) {
	await put('/api/points/' + pointId + '/animal', { animalId })
}

/** 驳回上报，直接删掉这个点位 */
export async function removePoint(pointId) {
	await del('/api/points/' + pointId)
}

/** 建档：志愿者/机构处理上报时新建动物档案 */
export async function createAnimal(payload) {
	const row = await post('/api/animals', payload)
	return toAnimal(row)
}

/* ---------- 物资互助 ---------- */
export async function fetchSupplies(kind) {
	const rows = await get('/api/supplies', kind ? { kind } : {})
	return (rows || []).map(toSupply)
}

export async function createSupply(payload) {
	const row = await post('/api/supplies', payload)
	return toSupply(row)
}

/** 对接一条需求，状态变已对接 */
export async function claimSupply(id) {
	const numId = String(id).replace(/^s/, '')
	return request('/api/supplies/' + numId + '/claim', { method: 'PUT' })
}

/* ---------- 科普 ---------- */
export async function fetchArticles() {
	const rows = await get('/api/articles')
	return (rows || []).map(toArticle)
}

export async function fetchArticleDetail(id) {
	const numId = String(id).replace(/^ar/, '')
	const row = await get('/api/articles/' + numId)
	return toArticle(row)
}

export async function fetchCourses() {
	const rows = await get('/api/courses')
	return (rows || []).map(toCourse)
}

/* ---------- 收藏 ---------- */
export async function fetchMyFavorites(userId) {
	const ids = await get('/api/favorites/mine', { userId })
	// 后端返回数字 id，页面统一用 a1 这种形式
	return (ids || []).map(id => 'a' + id)
}

export async function addFavorite(userId, animalId) {
	return post('/api/favorites', { userId, animalId: toNumId(animalId) })
}

export async function removeFavorite(userId, animalId) {
	return request('/api/favorites?userId=' + userId + '&animalId=' + toNumId(animalId), { method: 'DELETE' })
}

/* ---------- 领养申请 ---------- */
export async function submitApplication(payload) {
	// 页面里传的 animalId 可能是 a1 这种，转成数字
	const body = Object.assign({}, payload)
	if (body.animalId) body.animalId = Number(String(body.animalId).replace(/^a/, ''))
	return post('/api/applications', body)
}

export async function fetchMyApplications(userId) {
	return get('/api/applications/mine', { userId })
}

/* ---------- 登录注册 ---------- */
export async function login(phone, password) {
	return post('/api/auth/login', { phone, password })
}

export async function register(phone, password, nickname) {
	return post('/api/auth/register', { phone, password, nickname })
}
