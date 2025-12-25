import crypto from 'crypto'

function hmacSha256(key: Buffer | string, data: string) {
	return crypto.createHmac('sha256', key).update(data, 'utf8').digest()
}

function sha256Hex(data: string | Buffer) {
	return crypto.createHash('sha256').update(data).digest('hex')
}

function toAmzDate(date: Date) {
	// 20251225T090000Z
	return date.toISOString().replace(/[:-]|\.\d{3}/g, '')
}

function toDateStamp(amzDate: string) {
	// 20251225
	return amzDate.slice(0, 8)
}

function encodeRfc3986(str: string) {
	return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
}

export function encodeS3KeyToPath(key: string) {
	// S3 canonical uri: each segment RFC3986 encode, keep '/' separators
	return (
		'/' +
		key
			.split('/')
			.map((seg) => encodeRfc3986(seg))
			.join('/')
	)
}

function canonicalQueryString(params: Record<string, string>) {
	return Object.keys(params)
		.sort()
		.map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(params[k] ?? '')}`)
		.join('&')
}

function canonicalHeaders(headers: Record<string, string>) {
	const normalized: Record<string, string> = {}
	for (const [k, v] of Object.entries(headers)) {
		normalized[k.toLowerCase()] = (v ?? '').trim().replace(/\s+/g, ' ')
	}
	const keys = Object.keys(normalized).sort()
	const headerString = keys.map((k) => `${k}:${normalized[k]}\n`).join('')
	const signedHeaders = keys.join(';')
	return { headerString, signedHeaders }
}

function getSigningKey(secretAccessKey: string, dateStamp: string, region: string, service: string) {
	const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp)
	const kRegion = hmacSha256(kDate, region)
	const kService = hmacSha256(kRegion, service)
	const kSigning = hmacSha256(kService, 'aws4_request')
	return kSigning
}

export function presignUrlV4(opts: {
	method: 'PUT' | 'GET'
	url: URL
	region: string
	accessKeyId: string
	secretAccessKey: string
	expiresInSeconds: number
	/**
	 * 预签名里建议只签 host，避免客户端 header 不一致导致签名失效
	 */
	signedHeaders?: Record<string, string>
	now?: Date
}) {
	const {
		method,
		url,
		region,
		accessKeyId,
		secretAccessKey,
		expiresInSeconds,
		signedHeaders = { host: url.host },
		now = new Date(),
	} = opts

	const service = 's3'
	const amzDate = toAmzDate(now)
	const dateStamp = toDateStamp(amzDate)

	const algorithm = 'AWS4-HMAC-SHA256'
	const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`

	const { signedHeaders: signedHeadersStr, headerString } = canonicalHeaders(signedHeaders)

	const queryParams: Record<string, string> = {
		'X-Amz-Algorithm': algorithm,
		'X-Amz-Credential': `${accessKeyId}/${credentialScope}`,
		'X-Amz-Date': amzDate,
		'X-Amz-Expires': String(expiresInSeconds),
		'X-Amz-SignedHeaders': signedHeadersStr,
	}

	// 如果原 url 自带 query（一般不会），合并进去
	for (const [k, v] of url.searchParams.entries()) {
		queryParams[k] = v
	}

	const canonicalRequest = [
		method,
		url.pathname,
		canonicalQueryString(queryParams),
		headerString,
		signedHeadersStr,
		'UNSIGNED-PAYLOAD',
	].join('\n')

	const stringToSign = [algorithm, amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n')
	const signingKey = getSigningKey(secretAccessKey, dateStamp, region, service)
	const signature = crypto.createHmac('sha256', signingKey).update(stringToSign, 'utf8').digest('hex')

	queryParams['X-Amz-Signature'] = signature

	const signedUrl = new URL(url.toString())
	signedUrl.search = canonicalQueryString(queryParams)
	return signedUrl.toString()
}

export function signHeadersV4(opts: {
	method: 'DELETE' | 'GET'
	url: URL
	region: string
	accessKeyId: string
	secretAccessKey: string
	now?: Date
	additionalHeaders?: Record<string, string>
}) {
	const { method, url, region, accessKeyId, secretAccessKey, now = new Date(), additionalHeaders = {} } = opts
	const service = 's3'
	const algorithm = 'AWS4-HMAC-SHA256'
	const amzDate = toAmzDate(now)
	const dateStamp = toDateStamp(amzDate)
	const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`

	const headers: Record<string, string> = {
		host: url.host,
		'x-amz-date': amzDate,
		'x-amz-content-sha256': 'UNSIGNED-PAYLOAD',
		...Object.fromEntries(Object.entries(additionalHeaders).map(([k, v]) => [k.toLowerCase(), v])),
	}

	const { signedHeaders, headerString } = canonicalHeaders(headers)
	const canonicalRequest = [
		method,
		url.pathname,
		canonicalQueryString(Object.fromEntries(url.searchParams.entries())),
		headerString,
		signedHeaders,
		headers['x-amz-content-sha256'],
	].join('\n')

	const stringToSign = [algorithm, amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n')
	const signingKey = getSigningKey(secretAccessKey, dateStamp, region, service)
	const signature = crypto.createHmac('sha256', signingKey).update(stringToSign, 'utf8').digest('hex')

	const authorization = `${algorithm} Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

	return {
		...headers,
		Authorization: authorization,
	}
}
