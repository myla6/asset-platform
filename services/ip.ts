import { PRIVATE_IP_RANGES } from '@/model/auth'
import { NextRequest } from 'next/server'

/**
 * 检查 IP 是否在指定范围内
 */
export function isIpInRange(ip: string, start: string, end: string): boolean {
	const ipToNumber = (ip: string) => {
		return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0) >>> 0
	}
	const ipNum = ipToNumber(ip)
	const startNum = ipToNumber(start)
	const endNum = ipToNumber(end)
	return ipNum >= startNum && ipNum <= endNum
}

/**
 * 检查是否为内网 IP
 */
export function isPrivateIp(ip: string): boolean {
	return PRIVATE_IP_RANGES.some((range) => isIpInRange(ip, range.start, range.end))
}

/**
 * 获取客户端真实 IP
 */
export function getClientIp(request: NextRequest): string {
	// 1. 从 x-forwarded-for 头获取（代理后的真实 IP）
	const forwardedFor = request.headers.get('x-forwarded-for')
	if (forwardedFor) {
		// x-forwarded-for 可能包含多个 IP，取第一个
		return forwardedFor.split(',')[0].trim()
	}

	// 2. 从 x-real-ip 头获取
	const realIp = request.headers.get('x-real-ip')
	if (realIp) {
		return realIp.trim()
	}

	// 3. 从 x-client-ip 头获取
	const clientIp = request.headers.get('x-client-ip')
	if (clientIp) {
		return clientIp.trim()
	}

	return '0.0.0.0'
}
