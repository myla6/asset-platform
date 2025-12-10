import { Font } from '@prisma/client'
import { z } from 'zod'

export const fontSchema = z.object({
	name: z.string().min(1, '字体名称不能为空'),
	cssFamily: z.string().min(1, 'font-family 不能为空'),
	baseSize: z.number().int().min(10, '字号不能小于 10').max(40, '字号不能大于 40'),
	fontWeight: z.string().min(1, '字重不能为空'),
	previewText: z.string().max(100, '预览文案最多 100 个字').optional().default(''),
	status: z.enum(['ENABLED', 'DISABLED']),
	sort: z.number().int().optional(),
}) satisfies z.ZodType<
	Omit<Font, 'id' | 'createdAt' | 'updatedAt' | 'deleted'> & {
		sort?: number
	}
>
