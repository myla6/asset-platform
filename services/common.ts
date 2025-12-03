import { IDataResult } from '@/model/common'

/**
 * 类型安全的 fetch 包装函数
 */
export async function typedFetch<T, IsPagination extends boolean = false>(
	url: string,
	options?: RequestInit & {
		/**
		 * 是否检查响应状态码，默认为 true
		 */
		checkStatus?: boolean
	},
) {
	const { checkStatus = true, ...fetchOptions } = options || {}

	const response = await fetch(url, {
		method: 'post',
		...fetchOptions,
		headers: {
			'Content-Type': 'application/json',
			...fetchOptions?.headers,
		},
	})

	if (checkStatus && !response.ok) {
		throw new Error(`HTTP error! status: ${response.status}`)
	}

	return response.json() as Promise<IDataResult<T, IsPagination>>
}
