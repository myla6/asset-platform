import { NextRequest, NextResponse } from 'next/server'
import { PROTECTED_ROUTES } from './model/auth'
import { isAuthenticated } from './services/auth'

export async function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl

	// 只允许内网访问的路由
	// if (pathname.startsWith('/api/')) {
	// 	const clientIp = getClientIp(request)
	// 	if (!isPrivateIp(clientIp)) {
	// 		return NextResponse.json(
	// 			{
	// 				code: -1,
	// 				message: '禁止访问：此接口仅允许内网访问',
	// 			},
	// 			{ status: 403 },
	// 		)
	// 	}
	// 	return NextResponse.next()
	// }

	// 需要正常鉴权的路由
	const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route))
	// 如果不是保护路由，直接放行
	if (!isProtectedRoute) {
		return NextResponse.next()
	}

	try {
		const user = await isAuthenticated()
		if (!user) {
			// 未登录，直接重定向到登录页面，后续根据情况自定义返回数据（如果前端要自己定义未登录行为）
			return NextResponse.redirect(new URL('/login', request.url))
		}

		// token 有效，将用户信息添加到请求头
		const requestHeaders = new Headers(request.headers)
		requestHeaders.set('x-user-id', user.userId)
		requestHeaders.set('x-user-name', user.name)

		// 继续处理请求，但添加用户信息到头部
		return NextResponse.next({
			request: {
				headers: requestHeaders,
			},
		})
	} catch (error) {
		console.error('Middleware auth error:', error)
		return NextResponse.json({ code: -1, message: '认证失败，请重新登录' }, { status: 401 })
	}
}
