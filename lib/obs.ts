import { encodeS3KeyToPath, presignUrlV4, signHeadersV4 } from '@/lib/awsSigV4'

export type ObsConfig = {
	accessKeyId: string
	secretAccessKey: string
	region: string
	bucket: string
	/**
	 * OBS 域名（不带 bucket），例如：obs.cn-north-4.myhuaweicloud.com
	 */
	endpointHost: string
	/**
	 * 公网访问域名（可选）。默认 https://${bucket}.${endpointHost}
	 */
	publicBaseUrl?: string
}

export function getObsConfigFromEnv(): ObsConfig {
	const accessKeyId = process.env.OBS_ACCESS_KEY_ID || ''
	const secretAccessKey = process.env.OBS_SECRET_ACCESS_KEY || ''
	const region = process.env.OBS_REGION || ''
	const bucket = process.env.OBS_BUCKET || ''
	const endpointHost = process.env.OBS_ENDPOINT_HOST || ''
	const publicBaseUrl = process.env.OBS_PUBLIC_BASE_URL || undefined

	if (!accessKeyId || !secretAccessKey || !region || !bucket || !endpointHost) {
		throw new Error(
			'OBS env missing. Required: OBS_ACCESS_KEY_ID, OBS_SECRET_ACCESS_KEY, OBS_REGION, OBS_BUCKET, OBS_ENDPOINT_HOST',
		)
	}

	return { accessKeyId, secretAccessKey, region, bucket, endpointHost, publicBaseUrl }
}

export function getObsObjectUrl(config: ObsConfig, objectKey: string) {
	const base = config.publicBaseUrl || `https://${config.bucket}.${config.endpointHost}`
	// key 里通常有 '/'，用 encodeURI 处理即可
	return `${base}${encodeS3KeyToPath(objectKey)}`
}

export function presignPutObject(config: ObsConfig, objectKey: string, expiresInSeconds = 60) {
	const url = new URL(`https://${config.bucket}.${config.endpointHost}${encodeS3KeyToPath(objectKey)}`)
	const uploadUrl = presignUrlV4({
		method: 'PUT',
		url,
		region: config.region,
		accessKeyId: config.accessKeyId,
		secretAccessKey: config.secretAccessKey,
		expiresInSeconds,
	})
	return { uploadUrl, objectUrl: getObsObjectUrl(config, objectKey) }
}

export async function deleteObject(config: ObsConfig, objectKey: string) {
	const url = new URL(`https://${config.bucket}.${config.endpointHost}${encodeS3KeyToPath(objectKey)}`)
	const headers = signHeadersV4({
		method: 'DELETE',
		url,
		region: config.region,
		accessKeyId: config.accessKeyId,
		secretAccessKey: config.secretAccessKey,
	})

	const res = await fetch(url.toString(), {
		method: 'DELETE',
		headers,
	})

	// OBS 删除不存在对象也可能返回 204/404，按需调整；这里把非 2xx 当成失败
	if (!res.ok) {
		const text = await res.text().catch(() => '')
		throw new Error(`OBS delete failed: ${res.status} ${text}`)
	}
}
