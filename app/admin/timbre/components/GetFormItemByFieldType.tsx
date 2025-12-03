import { getExternalTimbreConfigDetailsById } from '@/services/timbre'
import { Input, InputNumber, Select } from 'antd'
import { RuleObject } from 'antd/es/form'
import FormItem from 'antd/es/form/FormItem'

type ArrayElement<T> = T extends (infer U)[] ? U : never
const GetFormItemByFieldType = (
	fieldConfig: ArrayElement<Awaited<ReturnType<typeof getExternalTimbreConfigDetailsById>>['data']>,
) => {
	const getFieldValidator = (rule: RuleObject, value: any, callback: (error?: string) => void) => {
		if (fieldConfig.filed_type !== 'select') {
			if (!fieldConfig.filed_value_options || !value) return callback()

			const { min, max } = fieldConfig.filed_value_options as { min: number; max: number }
			if (fieldConfig.filed_type === 'text') {
				if (max < value.length || min > value.length) {
					callback(`请输入${min}-${max}的字符`)
				} else {
					callback()
				}
			} else if (['float', 'int'].includes(fieldConfig.filed_type)) {
				if (max < value || min > value) {
					callback(`请输入${min}-${max}的数字`)
				} else {
					callback()
				}
			}
		}
		callback()
	}

	const getFormItemChild = () => {
		switch (fieldConfig.filed_type) {
			case 'text':
				return <Input allowClear placeholder="请输入" autoComplete="off" />
			case 'int':
				return <InputNumber precision={0} placeholder="请输入" />
			case 'float':
				return <InputNumber precision={2} placeholder="请输入" />
			case 'select':
				return (
					<Select
						allowClear
						placeholder="请选择"
						options={
							Array.isArray(fieldConfig.filed_value_options)
								? fieldConfig.filed_value_options.map((item) => ({
										label: item.name,
										value: item.value,
									}))
								: []
						}
					/>
				)
		}
	}

	if (!fieldConfig) {
		return <></>
	}
	return (
		<FormItem
			name={fieldConfig.field}
			label={fieldConfig.field_name}
			rules={[
				{ required: fieldConfig.required === 1, message: '此项必填' },
				{
					validator: getFieldValidator,
				},
			]}
			initialValue={
				['int', 'float'].includes(fieldConfig.filed_type)
					? Number(fieldConfig.filed_value_options)
					: fieldConfig.filed_value_options
			}
			hidden={fieldConfig.show === 0}
			dependencies={['externalCode']}
		>
			{getFormItemChild()}
		</FormItem>
	)
}

export default GetFormItemByFieldType
