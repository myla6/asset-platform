'use server'

import { IDataResult, TTS_GATEWAY } from '@/model/common'
import { prisma } from '@/model/prisma'
import { timbreSchema } from '@/model/timbre'
import { Gender, Status, Timbre } from '@prisma/client'
import { z } from 'zod'
import { typedFetch } from './common'

/**
 * 创建音色
 */
export async function createTimbre(data: z.infer<typeof timbreSchema>): Promise<IDataResult<boolean>> {
	try {
		// 验证数据
		const validatedData = timbreSchema.parse(data)

		// 创建音色
		const newTimbre = await prisma.timbre.create({
			data: {
				...validatedData,
				createdAt: new Date(),
				updatedAt: new Date(),
				deleted: false,
			},
		})

		createDemoUrl(newTimbre.id, JSON.stringify(data.formula))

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

		createDemoUrl(id, JSON.stringify(data.formula))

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

/**
 * 创建试听音频合成任务
 * @param id
 * @param formula
 */
async function createDemoUrl(id: string, formula: string) {
	typedFetch<{
		task_id: string
	}>(`${TTS_GATEWAY}/handle_async/tts_task/v1`, {
		body: formula,
	})
		.then((res) => {
			if (res.code === 0) {
				const taskId = res.data.task_id
				if (!taskId) {
					console.error('No task_id received from TTS service')
					return
				}

				// 轮询生成结果，最多轮询30次（20秒超时）
				let pollCount = 0
				const maxPolls = 30
				const pollInterval = 2000

				const pollTask = () => {
					++pollCount

					if (pollCount > maxPolls) {
						console.error(`Demo audio generation timeout for timbre ${id}`)
						return
					}

					typedFetch<{
						// 等于-1 直接中断轮询
						status: -1
						result?: {
							url: string
							// 1 处理中 2 成功 3 失败
							status: 1 | 2 | 3
						}
					}>(`${TTS_GATEWAY}/query/v1`, {
						body: JSON.stringify({
							task_id: taskId,
						}),
					})
						.then((res) => {
							if (res.code === 0) {
								if (res.data.status === -1) {
									throw new Error('query 轮询任务执行失败', {
										cause: JSON.stringify(res),
									})
								}
								// 成功
								if (res.data?.result?.status === 2) {
									prisma.timbre
										.update({
											where: { id },
											data: {
												demoUrl: res.data.result.url,
												updatedAt: new Date(),
											},
										})
										.catch((error) => {
											console.error('更新 demoUrl 到数据库失败:', error)
										})
								} else if (res.data.status === 3) {
									// 失败
									console.error(`语音合成失败 ${taskId}`)
								} else {
									// 继续轮询
									setTimeout(pollTask, pollInterval)
								}
							} else {
								console.error('query 接口 code 不为 0', res)
							}
						})
						.catch((error) => {
							console.error(error)
							// 继续轮询
							setTimeout(pollTask, pollInterval)
						})
				}

				// 开始轮询
				setTimeout(pollTask, pollInterval)
			}
		})
		.catch((error) => {
			console.error('Create demoUrl task error:', error)
		})
}

/**
 * 根据平台语音模型 CODE 如（豆包语音合成）获取平台音色（发音人 Speaker）配置
 * @param config
 * @returns
 */
export async function getPlatfromTimbreConfigList(config: { platformCode: string }) {
	try {
		const {
			code = 0,
			data,
			message = '获取平台音色列表配置成功',
		} = await typedFetch<{
			result: {
				id: number
				name: string
				voice_type: string
			}[]
		}>(`${TTS_GATEWAY}/handle/tts_timbre_list/v1`, {
			body: JSON.stringify({
				platform: config.platformCode,
			}),
		})

		return {
			code,
			data: data.result ?? [],
			message,
		}
	} catch (error) {
		console.error('getPlatfromTimbreConfigList error:', error)
		return {
			code: -1,
			message: '获取平台音色列表配置失败',
		}
	}
}

/**
 * 根据外部音色（发音人 Speaker）的 ID 获取各类音色个性化配置
 * @param config
 * @returns
 */
export async function getExternalTimbreConfigDetailsById(config: { id: number }) {
	try {
		const {
			code = 0,
			data,
			message = '获取外部音色情感配置成功',
		} = await typedFetch<{
			result: {
				// 字段 code
				field: string
				// 字段名称
				field_name: string
				// 字段类型
				filed_type: 'text' | 'int' | 'float' | 'select'
				// 是否必填 1 为必填
				required: 0 | 1
				filed_value_options: // 只有 filed_type 为 select 时才为数组
				| {
							name: string
							value: string
					  }[]
					| {
							max: number
							min: number
					  }
				// 1 表示需要在表单显示出来，否则就 hidden，但是新增编辑需要传回来
				show: 0 | 1
				// 当 show 为 1 时候，用这个当做默认值
				filed_value: any
			}[]
		}>(`${TTS_GATEWAY}/handle/tts_timbre_config/v1`, {
			body: JSON.stringify({
				timbre_id: config.id,
			}),
		})

		return {
			code,
			data: data.result ?? [],
			message,
		}
	} catch (error) {
		console.error('getExternalTimbreEmotionById error:', error)
		return {
			code: -1,
			message: '获取外部音色情感配置失败',
		}
	}
}
