'use client'

import {
	createImageAsset,
	deleteImageAssets,
	getImageAccessUrls,
	getImageList,
	getImageUploadPresign,
} from '@/services/image'
import { Button, Col, Form, Input, message, Modal, Row, Table, Upload } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { getColumns } from './defineConfig'

type ImageAssetRow = {
	id: string
	name: string
	url: string
	objectKey?: string
	size: number
	contentType: string
	createdAt: any
	updatedAt: any
}

export default function ImagePage() {
	const [form] = Form.useForm()
	const [data, setData] = useState<ImageAssetRow[]>([])
	const [loading, setLoading] = useState(false)
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [messageApi, contextHolder] = message.useMessage()
	const [modalApi, modalContextHolder] = Modal.useModal()

	const fetchData = async (values?: any) => {
		setLoading(true)
		try {
			const filters = values ? { name: values.name || undefined } : undefined
			const res = await getImageList(filters)
			if (res.code === 0) {
				const list = (res.data ?? []) as any[]
				// 私有桶：用 objectKey 批量换成可访问的短时签名 URL
				const keys = list.map((i) => i.objectKey).filter(Boolean) as string[]
				if (keys.length) {
					const signRes = await getImageAccessUrls(keys)
					if (signRes.code === 0) {
						for (const item of list) {
							const signed = signRes.data?.[item.objectKey]
							if (signed) item.url = signed
						}
					} else {
						messageApi.error(signRes.message)
					}
				}
				setData(list as ImageAssetRow[])
			} else {
				messageApi.error(res.message)
			}
		} finally {
			setLoading(false)
		}
	}

	const onRefresh = () => fetchData(form.getFieldsValue())

	useEffect(() => {
		fetchData()
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	const handleReset = () => {
		form.resetFields()
		fetchData()
	}

	const handleBatchDelete = () => {
		if (!selectedRowKeys.length) return
		modalApi.confirm({
			title: '确定要删除所选图片吗？',
			content: '会软删除数据库记录，并尝试从 OSS 删除对象',
			okText: '确定',
			cancelText: '取消',
			onOk: async () => {
				const ids = selectedRowKeys.map((k) => k.toString())
				const res = await deleteImageAssets(ids)
				if (res.code === 0) {
					messageApi.success(res.message)
					setSelectedRowKeys([])
					onRefresh()
				} else {
					messageApi.error(res.message)
				}
			},
		})
	}

	const rowSelection = useMemo(
		() => ({
			selectedRowKeys,
			onChange: (keys: React.Key[]) => setSelectedRowKeys(keys || []),
		}),
		[selectedRowKeys],
	)

	type CustomRequestOptions = {
		file: File | Blob | string
		onProgress?: (event: { percent: number }) => void
		onError?: (error: Error) => void
		onSuccess?: (data: any, file: any) => void
	}

	const customRequest = async (options: CustomRequestOptions) => {
		const file = options.file as File
		try {
			const presignRes = await getImageUploadPresign({
				filename: file.name,
				contentType: file.type,
				size: file.size,
			})
			if (presignRes.code !== 0) throw new Error(presignRes.message)

			const { uploadUrl, objectKey, objectUrl } = presignRes.data

			// 用 XHR PUT 才能拿到上传进度
			const xhr = new XMLHttpRequest()
			xhr.open('PUT', uploadUrl, true)
			if (file.type) xhr.setRequestHeader('Content-Type', file.type)

			xhr.upload.onprogress = (evt) => {
				if (evt.total > 0) options.onProgress?.({ percent: (evt.loaded / evt.total) * 100 })
			}
			xhr.onerror = () => options.onError?.(new Error('上传失败'))
			xhr.onload = async () => {
				if (xhr.status >= 200 && xhr.status < 300) {
					const createRes = await createImageAsset({
						name: file.name,
						objectKey,
						url: objectUrl,
						size: file.size,
						contentType: file.type || '',
						width: null,
						height: null,
					})
					if (createRes.code === 0) {
						options.onSuccess?.(createRes, file)
						messageApi.success('上传成功')
						onRefresh()
					} else {
						options.onError?.(new Error(createRes.message))
						messageApi.error(createRes.message)
					}
				} else {
					options.onError?.(new Error(`上传失败：${xhr.status}`))
				}
			}

			xhr.send(file)
		} catch (e: any) {
			options.onError?.(e)
			messageApi.error(e?.message || '上传失败')
		}
	}

	return (
		<div className="w-full h-full flex flex-col">
			{contextHolder}
			{modalContextHolder}

			<Form form={form} layout="inline" className="w-full flex items-center mb-[8]" onFinish={fetchData}>
				<Row className="w-full">
					<Col span={6}>
						<Form.Item name="name">
							<Input placeholder="按文件名模糊查询" allowClear />
						</Form.Item>
					</Col>
					<Col span={6} offset={12}>
						<div className="flex items-center justify-end gap-[5px]">
							<Button onClick={handleReset}>重置</Button>
							<Button type="primary" htmlType="submit">
								查询
							</Button>
						</div>
					</Col>
				</Row>
			</Form>

			<div className="flex items-center justify-between gap-[8px] mt-[8] mb-[12]">
				<Upload.Dragger
					accept="image/*"
					multiple
					showUploadList
					customRequest={customRequest}
					beforeUpload={(file) => {
						const isImage = file.type?.startsWith('image/')
						if (!isImage) {
							messageApi.error('仅支持图片文件')
							return Upload.LIST_IGNORE
						}
						return true
					}}
					style={{ padding: 12 }}
				>
					<div style={{ padding: 12 }}>点击或拖拽图片到这里上传（直传 OSS）</div>
				</Upload.Dragger>

				<div className="flex items-center gap-[6px]">
					<Button danger onClick={handleBatchDelete} disabled={selectedRowKeys.length === 0}>
						批量删除
					</Button>
				</div>
			</div>

			<Table
				rowKey="id"
				className="flex-1"
				rowSelection={rowSelection}
				columns={getColumns({
					refresh: onRefresh,
					onDelete: (id: string) => {
						modalApi.confirm({
							title: '确定要删除该图片吗？',
							content: '会软删除数据库记录，并尝试从 OSS 删除对象',
							okText: '确定',
							cancelText: '取消',
							onOk: async () => {
								const res = await deleteImageAssets([id])
								if (res.code === 0) {
									messageApi.success(res.message)
									onRefresh()
								} else {
									messageApi.error(res.message)
								}
							},
						})
					},
				})}
				dataSource={data}
				loading={loading}
				pagination={{ defaultPageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条数据` }}
				scroll={{ y: 'calc(100vh - 420px)' }}
			/>
		</div>
	)
}
