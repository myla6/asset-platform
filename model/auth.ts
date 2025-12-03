import z from 'zod'

// JWT 相关常量
export const JWT_SECRET = new TextEncoder().encode(
	process.env.JWT_SECRET || 'sfsdfsdfsfsd2424234234234,.,/@!$@#sfsfdtuuouior',
)
export const JWT_ALGORITHM = 'HS256'
export const JWT_EXPIRY_DAYS = 15
export const TOKEN_NAME = 'auth_token'

// 登录表单
export const loginSchema = z.object({
	username: z.string().min(5, '用户名至少需要5个字符'),
	password: z.string().min(1, '请输入密码'),
})

// 定义需要鉴权的路由
export const PROTECTED_ROUTES = ['/admin']

// 内网 IP 地址段
export const PRIVATE_IP_RANGES = [
	{ start: '10.0.0.0', end: '10.255.255.255' },
	{ start: '172.16.0.0', end: '172.31.255.255' },
	{ start: '192.168.0.0', end: '192.168.255.255' },
	{ start: '127.0.0.0', end: '127.255.255.255' },
]

export interface JWTPayload {
	userId: string
	name: string
}

export interface LoginResult {
	user: {
		id: string
		name: string
	} | null
}
