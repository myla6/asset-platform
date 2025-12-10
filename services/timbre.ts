'use server'

import { IDataResult } from '@/model/common'
import { prisma } from '@/model/prisma'
import { timbreSchema } from '@/model/timbre'
import { Gender, Status, Timbre } from '@prisma/client'
import { z } from 'zod'

/**
 * 创建音色
 */
export async function createTimbre(data: z.infer<typeof timbreSchema>): Promise<IDataResult<boolean>> {
	try {
		// 验证数据
		const validatedData = timbreSchema.parse(data)

		// 创建音色
		await prisma.timbre.create({
			data: {
				...validatedData,
				createdAt: new Date(),
				updatedAt: new Date(),
				deleted: false,
			},
		})

		return {
			code: 0,
			message: '音色创建成功',
			data: true,
		}
	} catch (error) {
		console.error('createTimbre error:', error)
		if (error instanceof z.ZodError) {
			return {
				code: -1,
				message: `数据验证失败: ${error.issues[0]?.message}`,
				data: false,
			}
		}
		return {
			code: -1,
			message: '创建音色失败',
			data: false,
		}
	}
}

/**
 * 更新音色
 */
export async function updateTimbre(id: string, data: z.infer<typeof timbreSchema>): Promise<IDataResult<boolean>> {
	try {
		// 验证音色是否存在
		const existingTimbre = await prisma.timbre.findFirst({
			where: { id, deleted: false },
		})

		if (!existingTimbre) {
			return {
				code: -1,
				message: '音色不存在',
				data: false,
			}
		}

		// 验证数据
		const validatedData = timbreSchema.parse(data)

		// 更新音色
		await prisma.timbre.update({
			where: { id },
			data: {
				...validatedData,
				updatedAt: new Date(),
			},
		})

		return {
			code: 0,
			message: '音色更新成功',
			data: true,
		}
	} catch (error) {
		console.error('updateTimbre error:', error)
		if (error instanceof z.ZodError) {
			return {
				code: -1,
				message: `数据验证失败: ${error.issues[0]?.message}`,
				data: false,
			}
		}
		return {
			code: -1,
			message: '更新音色失败',
			data: false,
		}
	}
}

/**
 * 删除音色（软删除，支持批量）
 */
export async function deleteTimbres(ids: string[]): Promise<IDataResult<string[]>> {
	try {
		if (ids.length === 0) {
			return {
				code: -1,
				message: '请选择要删除的音色',
				data: [],
			}
		}

		// 批量软删除
		await prisma.timbre.updateMany({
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
			message: `成功删除 ${ids.length} 个音色`,
			data: ids,
		}
	} catch (error) {
		console.error('Delete timbres error:', error)
		return {
			code: -1,
			message: '删除音色失败',
			data: [],
		}
	}
}

/**
 * 批量更新音色状态
 */
export async function updateTimbresStatus(ids: string[], status: Status): Promise<IDataResult<string[]>> {
	try {
		if (ids.length === 0) {
			return {
				code: -1,
				message: '请选择要更新状态的音色',
				data: [],
			}
		}

		// 批量更新状态
		await prisma.timbre.updateMany({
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
			message: `成功更新 ${ids.length} 个音色状态为${status === 'ENABLED' ? '启用' : '禁用'}`,
			data: ids,
		}
	} catch (error) {
		console.error('Update timbres status error:', error)
		return {
			code: -1,
			message: '更新音色状态失败',
			data: [],
		}
	}
}

/**
 * 获取音色列表（不分页）
 */
export async function getTimbreList(filters?: {
	ids?: string[]
	name?: string
	externalCode?: string
	gender?: Gender
	status?: Status
	platformCode?: string
	recommended?: boolean
	sorts?: Array<{
		[key: string]: 'asc' | 'desc'
	}>
}): Promise<IDataResult<Timbre[]>> {
	try {
		// 解构查询条件
		const { ids, name, sorts, ...otherFilters } = filters || {}

		// 额外过滤值为空的情况
		const filteredOtherFilters = Object.fromEntries(Object.entries(otherFilters).filter(([_, value]) => value))

		// 查询音色列表
		const timbres = await prisma.timbre.findMany({
			where: {
				deleted: false,
				...filteredOtherFilters,
				...(name && { name: { contains: name } }),
				...(ids && ids?.length > 0 && { id: { in: ids } }),
			},
			orderBy: sorts && sorts?.length > 0 ? sorts : [{ createdAt: 'desc' }],
		})

		return {
			code: 0,
			message: '获取音色列表成功',
			data: timbres,
		}
	} catch (error) {
		console.error('Get timbre list error:', error)
		return {
			code: -1,
			message: '获取音色列表失败',
			data: [],
		}
	}
}

/**
 * 批量更新音色排序
 */
export async function updateTimbresSort(
	sortItems: {
		id: string
		sort: number
	}[],
): Promise<IDataResult<boolean>> {
	try {
		if (sortItems.length === 0) {
			return {
				code: -1,
				message: '排序数据不能为空',
				data: false,
			}
		}

		// 验证所有音色是否存在
		const existingTimbres = await prisma.timbre.findMany({
			where: {
				id: { in: sortItems.map((item) => item.id) },
				deleted: false,
			},
			select: { id: true },
		})
		// 匹配数据库实际存在的 ids 然后做对比，有脏数据直接结束流程
		const existingIds = new Set(existingTimbres.map((t) => t.id))
		const missingIds = sortItems.map((item) => item.id).filter((id) => !existingIds.has(id))
		if (missingIds.length > 0) {
			return {
				code: -1,
				message: `音色不存在: ${missingIds.join(', ')}`,
				data: false,
			}
		}

		// 批量更新为最终的 sort 值
		await prisma.$transaction(async (tx) => {
			await Promise.all(
				sortItems.map((item) =>
					tx.timbre.update({
						where: { id: item.id },
						data: {
							sort: item.sort,
							updatedAt: new Date(),
						},
					}),
				),
			)
		})

		return {
			code: 0,
			message: `成功更新 ${sortItems.length} 个音色排序`,
			data: true,
		}
	} catch (error) {
		console.error('Update timbres sort error:', error)
		return {
			code: -1,
			message: '更新音色排序失败',
			data: false,
		}
	}
}

/**
 * 切换音色推荐状态
 */
export async function toggleTimbreRecommended(id: string): Promise<IDataResult<boolean>> {
	try {
		// 验证音色是否存在
		const existingTimbre = await prisma.timbre.findFirst({
			where: { id, deleted: false },
		})

		if (!existingTimbre) {
			return {
				code: -1,
				message: '音色不存在',
				data: false,
			}
		}

		// 切换推荐状态
		const timbre = await prisma.timbre.update({
			where: { id },
			data: {
				recommended: !existingTimbre.recommended,
				updatedAt: new Date(),
			},
		})

		return {
			code: 0,
			message: `音色${timbre.name}${timbre.recommended ? '已设为推荐' : '已取消推荐'}`,
			data: true,
		}
	} catch (error) {
		console.error('Toggle timbre recommended error:', error)
		return {
			code: -1,
			message: '切换推荐状态失败',
			data: false,
		}
	}
}
