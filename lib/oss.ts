import crypto from 'crypto'

export type OssConfig = {
	accessKeyId: string
	accessKeySecret: string
	bucket: string
	/**
	 * OSS 访问域名（不带 bucket），例如：oss-cn-chengdu.aliyuncs.com
	 */
	endpointHost: string
	/**
	 * 可选：外部访问域名（如 CDN 域名）。私有桶场景下也可以不填。
	 */
	publicBaseUrl?: string
}

function hmacSha1Base64(key: string, data: string) {
	return crypto.createHmac('sha1', key).update(data, 'utf8').digest('base64')
}

function encodeRfc3986(str: string) {
	return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
}

export function encodeOssKeyToPath(key: string) {
	return (
		'/' +
		key
			.split('/')
			.map((seg) => encodeRfc3986(seg))
			.join('/')
	)
}

export function getOssConfigFromEnv(): OssConfig {
	const accessKeyId = process.env.OSS_ACCESS_KEY_ID || ''
	const accessKeySecret = process.env.OSS_ACCESS_KEY_SECRET || ''
	const bucket = process.env.OSS_BUCKET || ''
	const endpointHost = process.env.OSS_ENDPOINT_HOST || ''
	const publicBaseUrl = process.env.OSS_PUBLIC_BASE_URL || undefined

	if (!accessKeyId || !accessKeySecret || !bucket || !endpointHost) {
		throw new Error(
			'OSS env missing. Required: OSS_ACCESS_KEY_ID, OSS_ACCESS_KEY_SECRET, OSS_BUCKET, OSS_ENDPOINT_HOST',
		)
	}

	return { accessKeyId, accessKeySecret, bucket, endpointHost, publicBaseUrl }
}

export function getOssUnsignedObjectUrl(config: OssConfig, objectKey: string) {
	const base = config.publicBaseUrl || `https://${config.bucket}.${config.endpointHost}`
	return `${base}${encodeOssKeyToPath(objectKey)}`
}

/**
 * OSS 预签名 URL（经典签名算法，HMAC-SHA1）
 *
 * 说明：
 * - 上传（PUT）如果签名时带了 contentType，则客户端必须发送一致的 Content-Type 头
 * - 私有桶访问（GET）用预签名 URL 最常见
 */
export function presignOssUrl(opts: {
	method: 'PUT' | 'GET'
	config: OssConfig
	objectKey: string
	expiresInSeconds: number
	contentType?: string
}) {
	const { method, config, objectKey, expiresInSeconds, contentType = '' } = opts
	const safeContentType = contentType ? contentType.trim() : ''
	const expires = Math.floor(Date.now() / 1000) + expiresInSeconds

	const canonicalizedResource = `/${config.bucket}/${objectKey}`
	const stringToSign = [method, '', safeContentType, String(expires), canonicalizedResource].join('\n')
	const signature = hmacSha1Base64(config.accessKeySecret, stringToSign)

	const url = new URL(`https://${config.bucket}.${config.endpointHost}${encodeOssKeyToPath(objectKey)}`)
	url.searchParams.set('OSSAccessKeyId', config.accessKeyId)
	url.searchParams.set('Expires', String(expires))
	url.searchParams.set('Signature', signature)

	return url.toString()
}

/**
 * 用 Authorization 头删除对象（服务端调用）
 */
export async function deleteOssObject(config: OssConfig, objectKey: string) {
	const url = new URL(`https://${config.bucket}.${config.endpointHost}${encodeOssKeyToPath(objectKey)}`)
	const date = new Date().toUTCString()

	// DELETE\nContent-MD5\nContent-Type\nDate\nCanonicalizedResource
	const canonicalizedResource = `/${config.bucket}/${objectKey}`
	const stringToSign = ['DELETE', '', '', date, canonicalizedResource].join('\n')
	const signature = hmacSha1Base64(config.accessKeySecret, stringToSign)
	const authorization = `OSS ${config.accessKeyId}:${signature}`

	const res = await fetch(url.toString(), {
		method: 'DELETE',
		headers: {
			Date: date,
			Authorization: authorization,
		},
	})

	// OSS 删除不存在的对象可能也会返回 204；非 2xx 认为失败
	if (!res.ok) {
		const text = await res.text().catch(() => '')
		throw new Error(`OSS delete failed: ${res.status} ${text}`)
	}
}
