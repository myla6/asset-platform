declare namespace NodeJS {
	interface ProcessEnv {
		// 中台项目自己的数据库地址
		DATABASE_URL: string
		// JWT 密钥
		JWT_SECRET: string
		// 依赖的文字合成语音服务网关
		TTS_GATEWAY: string

		/**
		 * 阿里云 OSS（私有桶 + 预签名直传/预览）
		 */
		OSS_ACCESS_KEY_ID: string
		OSS_ACCESS_KEY_SECRET: string
		OSS_BUCKET: string
		/**
		 * 例如：oss-cn-chengdu.aliyuncs.com
		 */
		OSS_ENDPOINT_HOST: string
		/**
		 * 可选：CDN/自定义域名（如 https://img.example.com）
		 */
		OSS_PUBLIC_BASE_URL?: string
	}
}
