'use server'

import { deleteOssObject, getOssConfigFromEnv, getOssUnsignedObjectUrl, presignOssUrl } from '@/lib/oss'
import { IDataResult } from '@/model/common'
import { imageAssetCreateSchema, imagePresignRequestSchema } from '@/model/imageAsset'
import { prisma } from '@/model/prisma'
import crypto from 'crypto'
import { z } from 'zod'

// 备注：某些环境下 IDE 的 Prisma 类型索引会滞后，导致误报 “prisma.imageAsset 不存在 / ImageAsset 不导出”。
// 这里用最小类型 + 断言，避免阻塞开发；真正的类型在 `prisma generate` 后会自动补齐。
type ImageAssetRow = {
	id: string
	name: string
	objectKey: string
	url: string
	size: number
	contentType: string
	width: number | null
	height: number | null
	createdAt: any
	updatedAt: any
	deleted: boolean
}

const db = prisma as unknown as typeof prisma & {
	imageAsset: {
		findMany: (args: any) => Promise<ImageAssetRow[]>
		create: (args: any) => Promise<any>
		updateMany: (args: any) => Promise<any>
	}
}

function getExt(filename: string) {
	const m = filename.toLowerCase().match(/\.([a-z0-9]+)$/)
	return m?.[1] ? `.${m[1]}` : ''
}

export async function getImageList(filters?: { name?: string }): Promise<IDataResult<ImageAssetRow[]>> {
	try {
		const where: any = { deleted: false }
		if (filters?.name) where.name = { contains: filters.name }

		const list = await db.imageAsset.findMany({
			where,
			orderBy: [{ createdAt: 'desc' }],
		})
		return { code: 0, message: '获取图片列表成功', data: list }
	} catch (error) {
		console.error('getImageList error:', error)
		return { code: -1, message: '获取图片列表失败', data: [] }
	}
}

export async function getImageUploadPresign(input: z.infer<typeof imagePresignRequestSchema>) {
	const validated = imagePresignRequestSchema.parse(input)
	const config = getOssConfigFromEnv()

	// 生成对象 key：image/yyyy/mm/dd/uuid.ext
	const now = new Date()
	const yyyy = String(now.getFullYear())
	const mm = String(now.getMonth() + 1).padStart(2, '0')
	const dd = String(now.getDate()).padStart(2, '0')
	const ext = getExt(validated.filename)
	const objectKey = `image/${yyyy}/${mm}/${dd}/${crypto.randomUUID()}${ext}`

	const uploadUrl = presignOssUrl({
		method: 'PUT',
		config,
		objectKey,
		expiresInSeconds: 5 * 60,
		contentType: validated.contentType || '',
	})
	const objectUrl = getOssUnsignedObjectUrl(config, objectKey)

	return {
		code: 0,
		message: '获取上传凭证成功',
		data: {
			objectKey,
			uploadUrl,
			objectUrl,
			expiresInSeconds: 5 * 60,
		},
	} satisfies IDataResult<{
		objectKey: string
		uploadUrl: string
		objectUrl: string
		expiresInSeconds: number
	}>
}

/**
 * 私有桶：为 objectKey 批量生成短时可访问 URL（GET）
 */
export async function getImageAccessUrls(
	objectKeys: string[],
	expiresInSeconds = 5 * 60,
): Promise<IDataResult<Record<string, string>>> {
	try {
		if (!objectKeys.length) return { code: 0, message: 'ok', data: {} }
		const config = getOssConfigFromEnv()
		const map: Record<string, string> = {}
		for (const key of objectKeys) {
			map[key] = presignOssUrl({ method: 'GET', config, objectKey: key, expiresInSeconds })
		}
		return { code: 0, message: '获取访问链接成功', data: map }
	} catch (error) {
		console.error('getImageAccessUrls error:', error)
		return { code: -1, message: '获取访问链接失败', data: {} }
	}
}

export async function createImageAsset(data: z.infer<typeof imageAssetCreateSchema>): Promise<IDataResult<boolean>> {
	try {
		const validated = imageAssetCreateSchema.parse(data)
		await db.imageAsset.create({
			data: {
				...validated,
				createdAt: new Date(),
				updatedAt: new Date(),
				deleted: false,
			},
		})
		return { code: 0, message: '图片入库成功', data: true }
	} catch (error) {
		console.error('createImageAsset error:', error)
		if (error instanceof z.ZodError) {
			return { code: -1, message: `数据验证失败: ${error.issues[0]?.message}`, data: false }
		}
		return { code: -1, message: '图片入库失败', data: false }
	}
}

export async function deleteImageAssets(ids: string[]): Promise<IDataResult<string[]>> {
	try {
		if (!ids.length) return { code: -1, message: '请选择要删除的图片', data: [] }

		const toDelete = await db.imageAsset.findMany({
			where: { id: { in: ids }, deleted: false },
			select: { id: true, objectKey: true },
		})

		// 先软删除 DB（即使 OSS 删除失败也不阻塞管理端）
		await db.imageAsset.updateMany({
			where: { id: { in: ids }, deleted: false },
			data: { deleted: true, updatedAt: new Date() },
		})

		// 再尝试删除 OSS 对象
		try {
			const config = getOssConfigFromEnv()
			await Promise.all(toDelete.map((i: { objectKey: string }) => deleteOssObject(config, i.objectKey)))
		} catch (e) {
			console.warn('OSS delete warning:', e)
		}

		return { code: 0, message: `成功删除 ${ids.length} 张图片`, data: ids }
	} catch (error) {
		console.error('deleteImageAssets error:', error)
		return { code: -1, message: '删除图片失败', data: [] }
	}
}
