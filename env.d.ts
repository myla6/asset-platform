declare namespace NodeJS {
	interface ProcessEnv {
		// 中台项目自己的数据库地址
		DATABASE_URL: string
		// JWT 密钥
		JWT_SECRET: string
		// 依赖的文字合成语音服务网关
		TTS_GATEWAY: string
	}
}
