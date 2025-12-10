import { Status } from '@prisma/client'
import { Button, Space, Switch, Tag } from 'antd'
import dayjs from 'dayjs'
import { OperationModal } from './components/OperationModal'

interface IProps {
	refresh: () => void
	onDelete: (id: string) => void
	/**
	 * 更新状态
	 * @param status 目标状态
	 * @param ids 可选的 id 列表，不传时由调用方决定
	 */
	onToggleStatus: (status: Status, ids?: string[]) => void | Promise<void>
}

const StatusOptions = [
	{
		label: '启用',
		value: Status.ENABLED,
	},
	{
		label: '禁用',
		value: Status.DISABLED,
	},
]

export const FilterOptions = {
	Status: StatusOptions,
}

export const getColumns = (props: IProps) => [
	{
		title: '名称',
		dataIndex: 'name',
		width: 160,
	},
	{
		title: 'font-family',
		dataIndex: 'cssFamily',
		ellipsis: true,
	},
	{
		title: '字号(px)',
		dataIndex: 'baseSize',
		width: 100,
	},
	{
		title: '字重',
		dataIndex: 'fontWeight',
		width: 100,
	},
	{
		title: '状态',
		dataIndex: 'status',
		width: 120,
		render: (text: Status, record: any) => (
			<Switch
				checked={text === Status.ENABLED}
				checkedChildren="启用"
				unCheckedChildren="禁用"
				onChange={(checked) =>
					props.onToggleStatus(checked ? Status.ENABLED : Status.DISABLED, [record.id])
				}
			/>
		),
	},
	{
		title: '预览',
		dataIndex: 'previewText',
		render: (text: string, record: any) => (
			<div
				style={{
					fontFamily: record.cssFamily,
					fontSize: `${record.baseSize}px`,
					fontWeight: record.fontWeight,
				}}
			>
				{text || '示例文字 AaBb 一二三'}
			</div>
		),
	},
	{
		title: '创建时间',
		render: (_: any, record: any) => (
			<Tag>{dayjs(record.createdAt).format('YYYY-MM-DD HH:mm:ss')}</Tag>
		),
	},
	{
		title: '操作',
		key: 'actions',
		width: 160,
		render: (_: any, record: any) => (
			<Space>
				<OperationModal
					trigger={
						<Button type="link" size="small">
							编辑
						</Button>
					}
					type="edit"
					detailInfo={record}
					onFinish={props.refresh}
				/>
				<Button type="link" size="small" danger onClick={() => props.onDelete(record.id)}>
					删除
				</Button>
			</Space>
		),
	},
]


