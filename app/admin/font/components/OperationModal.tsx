'use client'

import { createZodFormValidator, validateFormWithZod } from '@/lib/zodAntdResolver'
import { fontSchema } from '@/model/font'
import { createFont, updateFont } from '@/services/font'
import { Form, Input, InputNumber, message, Modal, Radio } from 'antd'
import React, { ReactHTMLElement, useState } from 'react'
import z from 'zod'
import { FilterOptions } from '../defineConfig'

export interface OperationModalProps {
	trigger: React.ReactNode
	type: 'create' | 'edit'
	onFinish: () => void
	detailInfo?: {
		id: string
	} & z.infer<typeof fontSchema>
}

export const OperationModal: React.FC<OperationModalProps> = ({ trigger, type, detailInfo, onFinish }) => {
	const [visible, setVisible] = useState(false)
	const [messageApi, contextHolder] = message.useMessage()
	const [form] = Form.useForm<any>()

	const fontValidator = createZodFormValidator(fontSchema)

	const handleOk = async () => {
		await form.validateFields()
		const values = form.getFieldsValue(true)

		const data: z.infer<typeof fontSchema> = {
			name: values.name?.trim(),
			cssFamily: values.cssFamily?.trim(),
			baseSize: Number(values.baseSize),
			fontWeight: values.fontWeight?.trim(),
			previewText: values.previewText?.trim?.() || '',
			status: values.status,
			sort: values.sort,
		}

		const res = await validateFormWithZod(fontSchema, data)
		if (!res.success) {
			messageApi.error(JSON.stringify(res.errors))
			return
		}

		if (type === 'create') {
			const result = await createFont(data)
			if (result.code === 0) {
				messageApi.success(result.message)
				setVisible(false)
				onFinish()
			} else {
				messageApi.error(result.message)
			}
		} else if (type === 'edit' && detailInfo) {
			const result = await updateFont(detailInfo.id, data)
			if (result.code === 0) {
				messageApi.success(result.message)
				setVisible(false)
				onFinish()
			} else {
				messageApi.error(result.message)
			}
		}
	}

	const handleCancel = () => {
		setVisible(false)
	}

	const initForm = () => {
		if (!detailInfo) {
			form.setFieldsValue({
				status: 'ENABLED',
				baseSize: 14,
				fontWeight: '400',
			})
			return
		}
		form.setFieldsValue(detailInfo)
	}

	return (
		<>
			{React.cloneElement(trigger as ReactHTMLElement<any>, { onClick: () => setVisible(true) })}
			<Modal
				title={type === 'create' ? '新建字体' : '编辑字体'}
				open={visible}
				onOk={handleOk}
				onCancel={handleCancel}
				destroyOnHidden
				afterOpenChange={(open) => {
					if (!open) {
						form.resetFields()
					} else {
						initForm()
					}
				}}
			>
				<div className="py-[5]">
					{contextHolder}
					<Form form={form} labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
						<Form.Item label="字体名称" name="name" rules={[fontValidator.name]}>
							<Input placeholder="例如：默认字体 / 阅读模式" />
						</Form.Item>
						<Form.Item label="font-family" name="cssFamily" rules={[fontValidator.cssFamily]}>
							<Input placeholder="例如：-apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif" />
						</Form.Item>
						<Form.Item label="基础字号" name="baseSize" rules={[fontValidator.baseSize]}>
							<InputNumber min={10} max={40} addonAfter="px" style={{ width: '100%' }} />
						</Form.Item>
						<Form.Item label="字重" name="fontWeight" rules={[fontValidator.fontWeight]}>
							<Input placeholder="例如：400 / 500 / bold" />
						</Form.Item>
						<Form.Item label="预览文案" name="previewText">
							<Input placeholder="留空则使用默认预览文字" />
						</Form.Item>
						<Form.Item label="状态" name="status" rules={[fontValidator.status]}>
							<Radio.Group optionType="button" options={FilterOptions.Status} />
						</Form.Item>
					</Form>
				</div>
			</Modal>
		</>
	)
}


