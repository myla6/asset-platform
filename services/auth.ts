'use server'

import { JWT_ALGORITHM, JWT_EXPIRY_DAYS, JWT_SECRET, JWTPayload, LoginResult, TOKEN_NAME } from '@/model/auth'
import { IDataResult } from '@/model/common'
import { prisma } from '@/model/prisma'
import { compare, hash } from 'bcrypt'
import { jwtVerify, SignJWT } from 'jose'
import { cookies } from 'next/headers'
/**
 * 面向对象的认证服务类
 */
class AuthService {
	public prisma = prisma

	/**
	 * 用 bcrypt 生成 hash, 传统 sha256 + 数据表持久化 salt 已经过时。
	 */
	async hashPassword(password: string): Promise<string> {
		const hashWithSalt = await hash(password, 12)
		return hashWithSalt
	}

	/**
	 * 验证密码
	 */
	async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
		return compare(password, hashedPassword)
	}

	/**
	 * 生成 JWT Token
	 */
	async generateToken(payload: JWTPayload): Promise<string> {
		return await new SignJWT(payload as any)
			.setProtectedHeader({ alg: JWT_ALGORITHM })
			.setIssuedAt()
			.setExpirationTime(`${JWT_EXPIRY_DAYS}d`)
			.sign(JWT_SECRET)
	}

	/**
	 * 验证 JWT Token
	 */
	async verifyToken(token: string): Promise<JWTPayload | null> {
		try {
			const { payload } = await jwtVerify(token, JWT_SECRET)
			return payload as unknown as JWTPayload
		} catch (error) {
			console.error('JWT verification error:', error)
			return null
		}
	}

	/**
	 * 获取当前登录用户信息
	 */
	async getCurrentUser(): Promise<JWTPayload | null> {
		try {
			const cookieStore = await cookies()
			const token = cookieStore.get(TOKEN_NAME)

			if (!token) {
				return null
			}

			return await this.verifyToken(token.value)
		} catch (error) {
			console.error('Get current user error:', error)
			return null
		}
	}

	/**
	 * 注册用户
	 */
	async register(name: string, password: string): Promise<IDataResult<boolean>> {
		try {
			// 检查用户是否已存在
			const existingUser = await this.prisma.user.findFirst({
				where: { name },
			})

			if (existingUser) {
				return {
					code: -1,
					message: '用户名已存在',
					data: false,
				}
			}

			// 生成加密密码
			const hashedPassword = await this.hashPassword(password)

			// 创建用户数据
			await this.prisma.user.create({
				data: {
					name,
					password: hashedPassword,
				},
			})

			return {
				code: 0,
				message: '创建用户成功',
				data: true,
			}
		} catch (error) {
			console.error('Register error:', error)
			return { code: -1, message: '创建用户失败', data: false }
		}
	}

	/**
	 * 登录用户并设置 Cookie
	 */
	async login(name: string, password: string): Promise<IDataResult<LoginResult>> {
		try {
			// 查找用户
			const user = await this.prisma.user.findFirst({
				where: { name },
			})

			if (!user) {
				return {
					code: -1,
					message: '用户名或密码错误',
					data: {
						user: null,
					},
				}
			}

			// 验证密码
			const isPasswordValid = await this.verifyPassword(password, user.password)
			if (!isPasswordValid) {
				return {
					code: -1,
					message: '用户名或密码错误',
					data: {
						user: null,
					},
				}
			}

			// 生成 JWT
			const token = await this.generateToken({
				userId: user.id,
				name: user.name,
			})

			// 设置 Cookie - Next.js 15 需要 await
			const cookieStore = await cookies()
			cookieStore.set(TOKEN_NAME, token, {
				httpOnly: true,
				secure: false,
				sameSite: 'strict',
				maxAge: JWT_EXPIRY_DAYS * 24 * 60 * 60, // 15 天
				path: '/',
			})

			return {
				code: 0,
				message: '登录成功',
				data: {
					user: {
						id: user.id,
						name: user.name,
					},
				},
			}
		} catch (error) {
			console.error('Login error:', error)
			return {
				code: -1,
				message: '登录失败，请稍后重试',
				data: {
					user: null,
				},
			}
		}
	}

	/**
	 * 退出登录并清除 Cookie
	 */
	async logout(): Promise<IDataResult<boolean>> {
		try {
			const cookieStore = await cookies()
			cookieStore.delete(TOKEN_NAME)
			return { code: 0, message: '退出登录成功', data: true }
		} catch (error) {
			console.error('Logout error:', error)
			return { code: -1, message: '退出登录失败', data: false }
		}
	}

	/**
	 * 检查用户是否已登录
	 */
	async isAuthenticated(): Promise<JWTPayload | null> {
		return await this.getCurrentUser()
	}
}

//  Next.js 15 Server Actions 的限制，无法导出类及实例，只能导出函数
const authService = new AuthService()

/**
 * 注册用户
 */
export async function register(name: string, password: string) {
	return await authService.register(name, password)
}

/**
 * 登录用户并设置 Cookie
 */
export async function login(name: string, password: string) {
	return await authService.login(name, password)
}

/**
 * 退出登录并清除 Cookie
 */
export async function logout() {
	return await authService.logout()
}

/**
 * 检查用户是否已登录
 */
export async function isAuthenticated() {
	return await authService.isAuthenticated()
}
