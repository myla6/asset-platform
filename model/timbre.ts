import { Timbre } from '@prisma/client'
import { z } from 'zod'

// 音色配方
export const formulaSchema = z
	.object({
		// 值和 timbreSchema 的 text 完全一致
		text: z.string(),
		// 值和 timbreSchema 的 platformCode 完全一致
		platform: z.string(),
	})
	.and(z.record(z.string(), z.any()))

export const timbreSchema = z.object({
	name: z.string().min(1, '音色名称不能为空'),
	platformName: z.string().min(1, '平台名称不能为空'),
	platformCode: z.string().min(1, '平台代码不能为空'),
	externalName: z.string().min(1, '外部音色名称不能为空'),
	externalCode: z.string().min(1, '外部音色代码不能为空'),
	gender: z.enum(['MALE', 'FEMALE', 'NEUTRAL']),
	status: z.enum(['ENABLED', 'DISABLED']),
	recommended: z.boolean(),
	text: z.string().min(5, '最少5个字').max(100, '最多100个字'),
	demoUrl: z.string().default(''),
	formula: formulaSchema,
}) satisfies z.ZodType<Omit<Timbre, 'id' | 'sort' | 'createdAt' | 'updatedAt' | 'deleted'>>

export const platformList = [
	{
		name: '豆包语音合成(异步)',
		platform: 'doubao_tts_v3_async',
	},
	{
		name: '豆包语音合成',
		platform: 'doubao_tts_v3',
	},
	{
		name: '豆包语音生成',
		platform: 'doubao_tts_v1',
	},
]
