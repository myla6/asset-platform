'use server'

import { IDataResult } from '@/model/common'
import { fontSchema } from '@/model/font'
import { prisma } from '@/model/prisma'
import { Font, Status } from '@prisma/client'
import { z } from 'zod'

/**
 * 新建字体
 */
export async function createFont(data: z.infer<typeof fontSchema>): Promise<IDataResult<boolean>> {
	try {
		const validated = fontSchema.parse(data)

		await prisma.font.create({
			data: {
				...validated,
				createdAt: new Date(),
				updatedAt: new Date(),
				deleted: false,
			},
		})

		return {
			code: 0,
			message: '字体创建成功',
			data: true,
		}
	} catch (error) {
		console.error('createFont error:', error)
		if (error instanceof z.ZodError) {
			return {
				code: -1,
				message: `数据验证失败: ${error.issues[0]?.message}`,
				data: false,
			}
		}
		return {
			code: -1,
			message: '创建字体失败',
			data: false,
		}
	}
}

/**
 * 更新字体
 */
export async function updateFont(id: string, data: z.infer<typeof fontSchema>): Promise<IDataResult<boolean>> {
	try {
		const exist = await prisma.font.findFirst({
			where: { id, deleted: false },
		})
		if (!exist) {
			return {
				code: -1,
				message: '字体不存在',
				data: false,
			}
		}

		const validated = fontSchema.parse(data)
		await prisma.font.update({
			where: { id },
			data: {
				...validated,
				updatedAt: new Date(),
			},
		})

		return {
			code: 0,
			message: '字体更新成功',
			data: true,
		}
	} catch (error) {
		console.error('updateFont error:', error)
		if (error instanceof z.ZodError) {
			return {
				code: -1,
				message: `数据验证失败: ${error.issues[0]?.message}`,
				data: false,
			}
		}
		return {
			code: -1,
			message: '更新字体失败',
			data: false,
		}
	}
}

/**
 * 删除字体（软删除，支持批量）
 */
export async function deleteFonts(ids: string[]): Promise<IDataResult<string[]>> {
	try {
		if (!ids.length) {
			return {
				code: -1,
				message: '请选择要删除的字体',
				data: [],
			}
		}

		await prisma.font.updateMany({
			where: {
				id: { in: ids },
				deleted: false,
			},
			data: {
				deleted: true,
				updatedAt: new Date(),
			},
		})

		return {
			code: 0,
			message: `成功删除 ${ids.length} 个字体`,
			data: ids,
		}
	} catch (error) {
		console.error('deleteFonts error:', error)
		return {
			code: -1,
			message: '删除字体失败',
			data: [],
		}
	}
}

/**
 * 更新字体状态
 */
export async function updateFontsStatus(ids: string[], status: Status): Promise<IDataResult<string[]>> {
	try {
		if (!ids.length) {
			return {
				code: -1,
				message: '请选择要更新状态的字体',
				data: [],
			}
		}

		await prisma.font.updateMany({
			where: {
				id: { in: ids },
				deleted: false,
			},
			data: {
				status,
				updatedAt: new Date(),
			},
		})

		return {
			code: 0,
			message: `成功更新 ${ids.length} 个字体状态`,
			data: ids,
		}
	} catch (error) {
		console.error('updateFontsStatus error:', error)
		return {
			code: -1,
			message: '更新字体状态失败',
			data: [],
		}
	}
}

/**
 * 字体列表
 */
export async function getFontList(filters?: { name?: string; status?: Status }): Promise<IDataResult<Font[]>> {
	try {
		const where: any = {
			deleted: false,
		}
		if (filters?.name) {
			where.name = { contains: filters.name }
		}
		if (filters?.status) {
			where.status = filters.status
		}

		const list = await prisma.font.findMany({
			where,
			orderBy: [{ sort: 'asc' }, { createdAt: 'desc' }],
		})

		return {
			code: 0,
			message: '获取字体列表成功',
			data: list,
		}
	} catch (error) {
		console.error('getFontList error:', error)
		return {
			code: -1,
			message: '获取字体列表失败',
			data: [],
		}
	}
}
