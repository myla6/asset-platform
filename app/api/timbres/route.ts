import { getTimbreList } from '@/services/timbre'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
	try {
		// 获取所有查询参数
		const searchParams = request.nextUrl.searchParams
		const params = Object.fromEntries(searchParams.entries())

		const result = await getTimbreList(params)

		if (result.code === 0) {
			return NextResponse.json(result)
		} else {
			return NextResponse.json(result, { status: 400 })
		}
	} catch (error) {
		console.error('Timbres GET error:', error)
		return NextResponse.json({ code: -1, message: '获取音色列表失败' }, { status: 500 })
	}
}
