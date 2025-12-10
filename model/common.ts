/**
 * 最简单的错误码定义
 */
export enum ResultCode {
	SUCCESS = 0,
	ERRROR = -1,
}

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
