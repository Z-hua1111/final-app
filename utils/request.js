/**
 * uni.request 的 Promise 封装
 * 后端统一返回 { code, msg, data }，code === 0 视为成功，直接把 data 交给调用方
 */
import { BASE_URL, TIMEOUT } from './config.js'

export function request(url, options = {}) {
	const { method = 'GET', data = {}, timeout = TIMEOUT } = options
	return new Promise((resolve, reject) => {
		uni.request({
			url: BASE_URL + url,
			method,
			data,
			timeout,
			header: { 'Content-Type': 'application/json' },
			success(res) {
				const body = res.data
				if (res.statusCode >= 200 && res.statusCode < 300 && body && body.code === 0) {
					resolve(body.data)
				} else {
					reject(new Error((body && body.msg) || ('请求失败 HTTP ' + res.statusCode)))
				}
			},
			fail(err) {
				reject(new Error(err.errMsg || '网络异常，检查后端是否启动'))
			}
		})
	})
}

export function get(url, data) {
	return request(url, { data })
}

export function post(url, data) {
	return request(url, { method: 'POST', data })
}

export function put(url, data) {
	return request(url, { method: 'PUT', data })
}

export function del(url, data) {
	return request(url, { method: 'DELETE', data })
}
