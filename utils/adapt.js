/**
 * 接口数据 -> 页面数据 的转换
 * 后端字段是数据库风格（species / intro / title…），页面沿用原来的 mock 结构（type / desc / t…），
 * 这样所有页面模板一行都不用改。
 */
import { BASE_URL } from './config.js'

const ANIMAL_STATUS = {
	0: '待领养',
	1: '医疗中',
	2: 'TNR 完成',
	3: '放归',
	4: '已领养'
}

/** 后端只存 /uploads/xxx.jpg，H5 调试时需要拼成完整地址才能访问 */
function toFullPhotoUrl(url) {
	if (!url) return ''
	return url.startsWith('/uploads/') ? BASE_URL + url : url
}

function splitPhotos(value) {
	return value ? String(value).split(',').filter(Boolean).map(toFullPhotoUrl) : []
}

/** 动物：id 加 a 前缀，保持和页面跳转 /pages/animal/animal?id=a1 一致 */
export function toAnimal(row) {
	if (!row) return null
	return {
		id: 'a' + row.id,
		name: row.name,
		emoji: row.emoji,
		bg: row.bg,
		cover: row.cover || '',
		type: row.species,
		age: row.age,
		gender: row.gender,
		fur: row.fur,
		temper: row.temper,
		status: ANIMAL_STATUS[row.status] || '待领养',
		loc: row.loc,
		finder: row.finder,
		found: row.found,
		org: row.org,
		desc: row.intro,
		timeline: row.timeline || []
	}
}

/** 点位：id 加 p 前缀，animal 字段指向动物 id */
export function toPoint(row) {
	if (!row) return null
	return {
		id: 'p' + row.id,
		x: row.x,
		y: row.y,
		emoji: row.emoji,
		color: row.color,
		type: row.type,
		title: row.title,
		desc: row.intro,
		contact: row.contact,
		photos: splitPhotos(row.photos),
		animal: row.animalId ? 'a' + row.animalId : null
	}
}

/** 文章：{ t, s, b } */
export function toArticle(row) {
	if (!row) return null
	return {
		id: 'ar' + row.id,
		t: row.title,
		s: row.summary,
		b: row.content
	}
}

/** 课程：{ t, e, d } */
export function toCourse(row) {
	if (!row) return null
	return {
		id: 'c' + row.id,
		t: row.title,
		e: row.emoji,
		d: row.summary,
		b: row.content
	}
}

/** 时间戳 -> "10 分钟前" 这种相对时间 */
export function relTime(str) {
	if (!str) return ''
	// 后端返回 2026-12-03T22:28:00，iOS 不认带 T 的格式，统一换成 /
	const t = new Date(String(str).replace(/-/g, '/').replace('T', ' ')).getTime()
	if (isNaN(t)) return ''
	const mins = Math.floor((Date.now() - t) / 60000)
	if (mins < 1) return '刚刚'
	if (mins < 60) return mins + ' 分钟前'
	const hours = Math.floor(mins / 60)
	if (hours < 24) return hours + ' 小时前'
	const days = Math.floor(hours / 24)
	if (days === 1) return '昨天'
	return days + ' 天前'
}

/** 物资：id 加 s 前缀，结构对齐 store 里的 needs / donates */
export function toSupply(row) {
	if (!row) return null
	return {
		id: 's' + row.id,
		kind: row.kind,
		title: row.title,
		qty: row.qty,
		loc: row.loc,
		urgent: row.urgent === 1,
		who: row.who,
		status: row.status,
		desc: row.intro,
		time: relTime(row.createTime),
		numId: row.id
	}
}

/** 我上报的点位：借动物卡片的字段样式展示（emoji / bg / name / desc） */
export function toReport(row) {
	if (!row) return null
	const photos = splitPhotos(row.photos)
	return {
		id: 'r' + row.id,
		emoji: row.emoji || '📍',
		bg: 'linear-gradient(135deg,#FFF3D6,#FFE1AE)',
		cover: photos[0] || '',
		name: row.title,
		desc: (row.intro || '') + (row.createTime ? ' · ' + relTime(row.createTime) : ''),
		type: row.type,
		photos: splitPhotos(row.photos),
		isReport: true
	}
}

