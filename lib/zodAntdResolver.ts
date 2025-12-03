import { type ZodObject, type ZodType } from 'zod'

interface AntdValidatorResult {
	validator: (_: any, value: any) => Promise<void>
	required?: boolean
}

/**
 * 创建表单验证器
 * @param schema
 * @returns
 */
export const createZodFormValidator = <T extends Record<string, any>>(schema: ZodObject<T>) => {
	const fieldValidators = {} as Record<keyof T, AntdValidatorResult>

	// 为每个字段创建验证器
	Object.keys(schema.shape ?? {}).forEach((key) => {
		const fieldSchema = schema.shape[key as keyof T]
		fieldValidators[key as keyof T] = createZodFieldValidator(fieldSchema)
	})

	return fieldValidators
}

// 创建单个字段的验证器
const createZodFieldValidator = <T>(fieldSchema: ZodType<T>) => {
	return {
		validator: async (_: any, value: any) => {
			const result = await fieldSchema.safeParseAsync(value)

			if (!result.success) {
				const issue = result.error.issues[0]
				let errorMessage = '验证失败'

				if (issue) {
					// 自定义错误提示，目前只需处理必填提示为中文
					switch (issue.code) {
						case 'invalid_type':
						case 'invalid_value':
							errorMessage = '此字段为必填项'
							break
						default:
							errorMessage = issue.message || '验证失败'
					}
				}

				return Promise.reject(new Error(errorMessage))
			}

			return Promise.resolve()
		},
		required: !fieldSchema.safeParse(undefined).success,
	}
}

/**
 * 完整表单验证（当你不用 form 自带的 onFinish 函数，你就可以用这个函数在任何时机校验你的表单数据，比如提交请求前）
 * @param schema
 * @param values
 * @returns
 */
export const validateFormWithZod = async <T>(schema: ZodType<T>, values: Partial<T>) => {
	const result = await schema.safeParseAsync(values)

	if (result.success) {
		return { success: true, data: result.data, errors: {} }
	}

	const errors: Record<string, string[]> = {}
	result.error.issues.forEach((issue) => {
		const key = issue.path.join('.')
		errors[key] = [...(errors[key] || []), issue.message]
	})

	return { success: false, data: null, errors }
}
