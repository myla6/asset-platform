'use client'

import { createZodFormValidator, validateFormWithZod } from '@/lib/zodAntdResolver'
import { timbreSchema } from '@/model/timbre'
import {
	createTimbre,
	getExternalTimbreConfigDetailsById,
	getPlatfromTimbreConfigList,
	updateTimbre,
} from '@/services/timbre'
import { Form, Input, message, Modal, Radio, Select, Switch } from 'antd'
import { useWatch } from 'antd/es/form/Form'
import React, { ReactHTMLElement, useState } from 'react'
import z from 'zod'
import { FilterOptions } from '../defineConfig'
import GetFormItemByFieldType from './GetFormItemByFieldType'

export interface OperationModalProps {
	trigger: React.ReactNode
	type: 'create' | 'edit'
	onFinish: () => void
	detailInfo?: {
		id: string
	} & z.infer<typeof timbreSchema>
}

export const OperationModal: React.FC<OperationModalProps> = ({ trigger, type, detailInfo, onFinish }) => {
	const [visible, setVisible] = useState(false)
	const [messageApi, contextHolder] = message.useMessage()
	const [form] = Form.useForm<any>()
	const [externalOptions, setExternalOptions] = useState<{ label: string; value: string; id: number }[] | undefined>([])
	const [formulaFields, setFormulaFields] = useState<
		Awaited<ReturnType<typeof getExternalTimbreConfigDetailsById>>['data']
	>([])
	const platformCode = useWatch('platformCode', form)

	const timbreValidator = createZodFormValidator(timbreSchema)

	const trimObjectValues = (obj: Record<string, any>): Record<string, any> => {
		return Object.entries(obj).reduce(
			(acc, [key, value]) => {
				acc[key] = typeof value === 'string' ? value.trim() : value
				return acc
			},
			{} as Record<string, any>,
		)
	}
	const handleOk = async () => {
		await form.validateFields()
		const values = trimObjectValues(form.getFieldsValue(true))

		const { name, text, platformCode, externalCode, gender, status, recommended, ...dynamicFormula } = values
		const data: z.infer<typeof timbreSchema> = {
			name,
			platformCode,
			platformName: FilterOptions.Platform.find((item) => item.value === platformCode)?.label || '',
			externalCode,
			externalName: externalCode,
			gender,
			status,
			text,
			demoUrl: '',
			recommended,
			formula: {
				text,
				platform: platformCode,
				...dynamicFormula,
			},
		}

		const res = await validateFormWithZod(timbreSchema, data)
		if (!res.success) {
			messageApi.error(JSON.stringify(res.errors))
			return
		}

		if (type === 'create') {
			const res = await createTimbre(data)
			if (res.code === 0) {
				setVisible(false)
				onFinish()
			} else {
				messageApi.error(res.message)
			}
		} else if (type === 'edit' && detailInfo) {
			const res = await updateTimbre(detailInfo.id, data)
			if (res.code === 0) {
				setVisible(false)
				onFinish()
			} else {
				messageApi.error(res.message)
			}
		}
	}

	const fetchExternalOptions = async (platformCode?: string) => {
		if (!platformCode) {
			setExternalOptions([])
			return
		}
		const res = await getPlatfromTimbreConfigList({ platformCode })
		if (res.code === 0) {
			if (detailInfo) {
				const externalId = res.data?.find((item) => item.voice_type === detailInfo.externalCode)?.id
				if (externalId) {
					fetchEmotionOptions(externalId)
				}
			}
			setExternalOptions(
				res.data?.map((item) => ({
					id: item.id,
					label: item.name,
					value: item.voice_type,
				})),
			)
		}
	}

	const fetchEmotionOptions = async (externalId: number) => {
		const res = await getExternalTimbreConfigDetailsById({ id: externalId })
		if (res.code === 0) {
			setFormulaFields(res.data ?? [])
		}
	}

	const updateExternalOptions = (platformCode: string) => {
		form.setFieldsValue({
			externalCode: undefined,
		})
		fetchExternalOptions(platformCode)
	}

	const updateEmotionOptions = (id: number) => {
		form.setFieldsValue({
			emotion: undefined,
		})
		fetchEmotionOptions(id)
	}

	const initForm = () => {
		if (!detailInfo) {
			form.setFieldsValue({
				recommended: false,
				status: 'DISABLED',
			})
			return
		}
		form.setFieldsValue({
			...detailInfo,
			...detailInfo.formula,
			formula: undefined,
		})
		fetchExternalOptions(detailInfo?.platformCode)
	}

	const handleCancel = () => {
		setVisible(false)
	}

	return (
		<>
			{React.cloneElement(trigger as ReactHTMLElement<any>, { onClick: () => setVisible(true) })}
			<Modal
				width={700}
				title={type === 'create' ? '新建音色' : '编辑音色'}
				destroyOnHidden
				afterOpenChange={(open) => {
					if (!open) {
						form.resetFields()
						setExternalOptions([])
						setFormulaFields([])
					} else {
						initForm()
					}
				}}
				open={visible}
				onOk={handleOk}
				onCancel={handleCancel}
			>
				<div className="h-[60vh] overflow-auto py-[5]">
					{contextHolder}
					<Form form={form} labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} style={{ paddingRight: 40 }}>
						<Form.Item label="客户端名称" name="name" rules={[timbreValidator.name]}>
							<Input placeholder="请输入名称" />
						</Form.Item>
						<Form.Item label="渠道" name="platformCode" rules={[timbreValidator.platformCode]}>
							<Radio.Group
								optionType="button"
								options={FilterOptions.Platform}
								disabled={type === 'edit'}
								onChange={(e) => {
									const code = e.target.value
									updateExternalOptions(code)
									form.setFieldValue('platformCode', code)
								}}
							/>
						</Form.Item>
						<Form.Item
							label="外部音色代码"
							name="externalCode"
							hidden={!platformCode}
							dependencies={['platformCode']}
							rules={[timbreValidator.externalCode]}
						>
							<Select
								placeholder="请选择"
								options={externalOptions}
								showSearch
								disabled={type === 'edit'}
								onSelect={(value) => {
									const externalId = externalOptions?.find((item) => item.value === value)?.id
									if (externalId) {
										updateEmotionOptions(externalId)
									}
								}}
								optionRender={(props: Record<string, any>) => (
									<div className="gap-[5px]">
										<div className="text-[14px] text-[#666666]">{props.label}</div>
										<div className="text-[12px] text-[#999999]">{props.value}</div>
									</div>
								)}
							/>
						</Form.Item>
						<Form.Item label="音色性别" name="gender" rules={[timbreValidator.gender]}>
							<Radio.Group optionType="button" options={FilterOptions.Gender} />
						</Form.Item>
						<Form.Item label="是否推荐" name="recommended" rules={[timbreValidator.recommended]}>
							<Switch checkedChildren="是" unCheckedChildren="否" />
						</Form.Item>
						<Form.Item label="状态" name="status" rules={[timbreValidator.status]}>
							<Radio.Group optionType="button" options={FilterOptions.Status} />
						</Form.Item>
						<Form.Item label="文案" name="text" rules={[timbreValidator.text]}>
							<Input placeholder="请输入文案" />
						</Form.Item>
						{formulaFields?.map((item) => (
							<GetFormItemByFieldType key={item.field} {...item} />
						))}
					</Form>
				</div>
			</Modal>
		</>
	)
}
