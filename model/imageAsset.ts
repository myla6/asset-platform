import { ImageAsset } from '@prisma/client'
import { z } from 'zod'

export const imageAssetCreateSchema = z.object({
	name: z.string().min(1, '文件名不能为空'),
	objectKey: z.string().min(1, 'objectKey 不能为空'),
	url: z.string().min(1, 'url 不能为空'),
	size: z.number().int().nonnegative().default(0),
	contentType: z.string().default(''),
	width: z.number().int().positive().nullable().default(null),
	height: z.number().int().positive().nullable().default(null),
}) satisfies z.ZodType<Omit<ImageAsset, 'id' | 'createdAt' | 'updatedAt' | 'deleted'>>

export const imagePresignRequestSchema = z.object({
	filename: z.string().min(1),
	contentType: z.string().optional().default(''),
	size: z.number().int().nonnegative(),
})
