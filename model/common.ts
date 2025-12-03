/**
 * 最简单的错误码定义
 */
export enum ResultCode {
	SUCCESS = 0,
	ERRROR = -1,
}

/**
 * 语言转文字服务网关
 */
export const TTS_GATEWAY = process.env.TTS_GATEWAY

/**
 * 项目默认的分页结构
 */
export interface IPaginationList<T> {
	page: number
	size: number
	total: number
	list: T[]
}

/**
 * 项目默认的数据响应结构
 */
export interface IDataResult<T, IsPagination extends boolean = false> {
	code: ResultCode
	message: string
	data: IsPagination extends true ? IPaginationList<T> : T
}
