'use client'

import { deleteTimbres, getTimbreList, updateTimbresSort, updateTimbresStatus } from '@/services/timbre'
import { Status, type Timbre } from '@prisma/client'
import { Button, Col, Form, Input, InputNumber, message, Modal, Row, Select, Table } from 'antd'
import { useEffect, useState } from 'react'
import { OperationModal } from './components/OperationModal'
import { FilterOptions, getColumns } from './defineConfig'

export default function Timbre() {
	const [form] = Form.useForm()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [data, setData] = useState<Timbre[]>([])
	const [loading, setLoading] = useState(false)
	const [messageApi, contextHolder] = message.useMessage()
	const [modalApi, modalContextHolder] = Modal.useModal()

	const [sortForm] = Form.useForm()

	const fetchData = async (values?: any) => {
		const filters = values
			? {
					...values,
					ids: values.ids ? [values.ids] : undefined,
					externalCode: values.externalCode ? values.externalCode : undefined,
					recommended: values.recommended ? values.recommended === '1' : undefined,
				}
			: undefined
		setLoading(true)
		try {
			const res = await getTimbreList(filters)
			if (res.code === 0) {
				console.log(res.data, '音色列表数据')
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

	const onFinish = (values: any) => {
		fetchData(values)
	}

	const handleReset = () => {
		form.resetFields()
		fetchData()
	}

	const handleBatchDelete = () => {
		if (selectedRowKeys.length === 0) return
		modalApi.confirm({
			title: '确定要删除吗？',
			content: '删除后不可恢复',
			okText: '确定',
			cancelText: '取消',
			onOk: () => {
				const ids = selectedRowKeys.map((item) => item.toString())
				deleteTimbres(ids).then((res) => {
					if (res.code === 0) {
						messageApi.success(res.message)
						onRefresh()
						setSelectedRowKeys([])
					}
				})
			},
		})
	}

	const handleSortData = (id: string, sort: number) => {
		modalApi.confirm({
			title: '音色排序',
			content: (
				<Form form={sortForm} initialValues={{ newSort: sort }}>
					<Form.Item required name="newSort" label="排序字段">
						<InputNumber precision={0} placeholder="请输入" />
					</Form.Item>
				</Form>
			),
			okText: '确定',
			cancelText: '取消',
			onOk: async () => {
				await sortForm.validateFields()
				const res = await updateTimbresSort([{ id, sort: sortForm.getFieldValue('newSort') }])
				if (res.code === 0) {
					messageApi.success(res.message)
					onRefresh()
				}
			},
		})
	}

	const handleToggleStatus = async (status: Status, ids?: string[]) => {
		if (!ids && selectedRowKeys.length === 0) return
		const selectedIds = ids || selectedRowKeys.map((item) => item.toString())
		const res = await updateTimbresStatus(selectedIds, status)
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
		onChange: (selectedKeys: React.Key[]) => {
			setSelectedRowKeys(selectedKeys || [])
		},
	}

	const handleUpdateData = ({
		type,
		id,
		status,
		sort,
	}: {
		type: 'delete' | 'toggleStatus' | 'sort'
		id: string
		status?: Status
		sort?: number
	}) => {
		if (type === 'delete') {
			modalApi.confirm({
				title: '确定要删除吗？',
				content: '删除后不可恢复',
				okText: '确定',
				cancelText: '取消',
				onOk: () => {
					deleteTimbres([id]).then((res) => {
						if (res.code === 0) {
							messageApi.success(res.message)
							onRefresh()
						}
					})
				},
			})
		} else if (type === 'toggleStatus' && status) {
			handleToggleStatus(status, [id])
		} else if (type === 'sort' && sort) {
			handleSortData(id, sort)
		}
	}

	useEffect(() => {
		fetchData()
	}, [])

	return (
		<div className="w-full h-full flex flex-col">
			{contextHolder}
			{modalContextHolder}
			<Form form={form} layout="inline" className="w-full flex items-center" onFinish={onFinish}>
				<Row className="w-full">
					<Col span={3}>
						<Form.Item name="name">
							<Input placeholder="名称" allowClear />
						</Form.Item>
					</Col>
					<Col span={3}>
						<Form.Item name="ids">
							<Input placeholder="音色ID" allowClear />
						</Form.Item>
					</Col>
					<Col span={3}>
						<Form.Item name="platformCode">
							<Select placeholder="渠道" options={FilterOptions.Platform} allowClear />
						</Form.Item>
					</Col>
					<Col span={3}>
						<Form.Item name="externalCode">
							<Input placeholder="外部音色代码" allowClear />
						</Form.Item>
					</Col>
					<Col span={3}>
						<Form.Item name="gender">
							<Select placeholder="性别" options={FilterOptions.Gender} allowClear />
						</Form.Item>
					</Col>
					<Col span={3}>
						<Form.Item name="status">
							<Select placeholder="状态" options={FilterOptions.Status} allowClear />
						</Form.Item>
					</Col>
					<Col span={3}>
						<Form.Item name="recommended">
							<Select
								placeholder="推荐"
								options={[
									{
										label: '是',
										value: '1',
									},
									{
										label: '否',
										value: '0',
									},
								]}
								allowClear
							/>
						</Form.Item>
					</Col>
					<Col span={3}>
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
				<Button onClick={() => handleToggleStatus(Status.ENABLED)} disabled={selectedRowKeys.length === 0}>
					批量启用
				</Button>
				<Button onClick={() => handleToggleStatus(Status.DISABLED)} disabled={selectedRowKeys.length === 0}>
					批量禁用
				</Button>
				<Button danger onClick={handleBatchDelete} disabled={selectedRowKeys.length === 0}>
					批量删除
				</Button>
				{/* <HandleSortModal onRefresh={onRefresh} trigger={<Button type="primary">排序</Button>} /> */}
				<OperationModal trigger={<Button type="primary">新建</Button>} onFinish={onRefresh} type="create" />
			</div>
			<Table
				rowKey="id"
				className="flex-1"
				rowSelection={rowSelection}
				columns={getColumns({ refresh: onRefresh, handleUpdateData })}
				dataSource={data}
				loading={loading}
				pagination={{ defaultPageSize: 20, showSizeChanger: true, showTotal: (total) => `共 ${total} 条数据` }}
				scroll={{ y: 'calc(100vh - 360px)' }}
			/>
		</div>
	)
}
