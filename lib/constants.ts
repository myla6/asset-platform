/**
 * 上传相关的全局约定（前端用）
 */
export const UPLOAD_LIMITS = {
	/**
	 * 图片最大大小（bytes）
	 */
	IMAGE_MAX_SIZE: 10 * 1024 * 1024,
} as const

export const UPLOAD_ACCEPT = {
	/**
	 * 浏览器 accept 语法
	 */
	IMAGE: 'image/*',
} as const
