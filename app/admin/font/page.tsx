'use client'

import { deleteFonts, getFontList, updateFontsStatus } from '@/services/font'
import { Status, type Font } from '@prisma/client'
import { Button, Col, Form, Input, message, Modal, Row, Select, Table } from 'antd'
import { useEffect, useState } from 'react'
import { FilterOptions, getColumns } from './defineConfig'
import { OperationModal } from './components/OperationModal'

export default function FontPage() {
	const [form] = Form.useForm()
	const [data, setData] = useState<Font[]>([])
	const [loading, setLoading] = useState(false)
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [messageApi, contextHolder] = message.useMessage()
	const [modalApi, modalContextHolder] = Modal.useModal()

	const fetchData = async (values?: any) => {
		setLoading(true)
		try {
			const filters = values
				? {
						name: values.name || undefined,
						status: values.status || undefined,
				  }
				: undefined

			const res = await getFontList(filters)
			if (res.code === 0) {
				setData(res.data ?? [])
			}
		} finally {
			setLoading(false)
		}
	}

	const onRefresh = () => {
		const values = form.getFieldsValue()
		fetchData(values)
	}

	const handleReset = () => {
		form.resetFields()
		fetchData()
	}

	const handleFinish = (values: any) => {
		fetchData(values)
	}

	const handleBatchDelete = () => {
		if (!selectedRowKeys.length) return
		modalApi.confirm({
			title: '确定要删除所选字体吗？',
			content: '删除后不可恢复',
			okText: '确定',
			cancelText: '取消',
			onOk: async () => {
				const ids = selectedRowKeys.map((item) => item.toString())
				const res = await deleteFonts(ids)
				if (res.code === 0) {
					messageApi.success(res.message)
					onRefresh()
					setSelectedRowKeys([])
				}
			},
		})
	}

	const handleToggleStatus = async (status: Status, ids?: string[]) => {
		const targetIds = ids || selectedRowKeys.map((item) => item.toString())
		if (!targetIds.length) return
		const res = await updateFontsStatus(targetIds, status)
		if (res.code === 0) {
			messageApi.success(res.message)
			onRefresh()
			if (!ids) {
				setSelectedRowKeys([])
			}
		}
	}

	const rowSelection = {
		selectedRowKeys,
		onChange: (keys: React.Key[]) => setSelectedRowKeys(keys || []),
	}

	useEffect(() => {
		fetchData()
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<div className="w-full h-full flex flex-col">
			{contextHolder}
			{modalContextHolder}

			<Form
				form={form}
				layout="inline"
				className="w-full flex items-center mb-[8]"
				onFinish={handleFinish}
			>
				<Row className="w-full">
					<Col span={6}>
						<Form.Item name="name">
							<Input placeholder="字体名称" allowClear />
						</Form.Item>
					</Col>
					<Col span={6}>
						<Form.Item name="status">
							<Select placeholder="状态" options={FilterOptions.Status} allowClear />
						</Form.Item>
					</Col>
					<Col span={6} offset={6}>
						<div className="flex items-center justify-end gap-[5px]">
							<Button onClick={handleReset}>重置</Button>
							<Button type="primary" htmlType="submit">
								查询
							</Button>
						</div>
					</Col>
				</Row>
			</Form>

			<div className="flex items-center justify-end gap-[4] mt-[8] mb-[4]">
				<Button
					onClick={() => handleToggleStatus(Status.ENABLED)}
					disabled={selectedRowKeys.length === 0}
				>
					批量启用
				</Button>
				<Button
					onClick={() => handleToggleStatus(Status.DISABLED)}
					disabled={selectedRowKeys.length === 0}
				>
					批量禁用
				</Button>
				<Button danger onClick={handleBatchDelete} disabled={selectedRowKeys.length === 0}>
					批量删除
				</Button>
				<OperationModal
					trigger={<Button type="primary">新建字体</Button>}
					type="create"
					onFinish={onRefresh}
				/>
			</div>

			<Table
				rowKey="id"
				className="flex-1"
				rowSelection={rowSelection}
				columns={getColumns({
					refresh: onRefresh,
					onDelete: (id: string) => {
						modalApi.confirm({
							title: '确定要删除该字体吗？',
							content: '删除后不可恢复',
							okText: '确定',
							cancelText: '取消',
							onOk: async () => {
								const res = await deleteFonts([id])
								if (res.code === 0) {
									messageApi.success(res.message)
									onRefresh()
								}
							},
						})
					},
					onToggleStatus: handleToggleStatus,
				})}
				dataSource={data}
				loading={loading}
				pagination={{
					defaultPageSize: 20,
					showSizeChanger: true,
					showTotal: (total) => `共 ${total} 条数据`,
				}}
				scroll={{ y: 'calc(100vh - 360px)' }}
			/>
		</div>
	)
}


