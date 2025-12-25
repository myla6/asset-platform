import { Button, Image, Space, Tag, Typography } from 'antd'
import dayjs from 'dayjs'

export type ImageAssetRow = {
	id: string
	name: string
	url: string
	size: number
	contentType: string
	createdAt: any
}

interface IProps {
	refresh: () => void
	onDelete: (id: string) => void
}

export const getColumns = (props: IProps) => [
	{
		title: '预览',
		dataIndex: 'url',
		width: 100,
		render: (url: string, record: ImageAssetRow) => (
			<Image
				src={url}
				alt={record.name}
				width={64}
				height={64}
				style={{ objectFit: 'cover', borderRadius: 8 }}
				preview={{ src: url }}
			/>
		),
	},
	{
		title: '文件名',
		dataIndex: 'name',
		width: 220,
		ellipsis: true,
	},
	{
		title: '大小',
		dataIndex: 'size',
		width: 110,
		render: (size: number) => <Tag>{(size / 1024).toFixed(1)} KB</Tag>,
	},
	{
		title: '类型',
		dataIndex: 'contentType',
		width: 160,
		ellipsis: true,
	},
	{
		title: 'URL',
		dataIndex: 'url',
		ellipsis: true,
		render: (url: string) => (
			<Typography.Text ellipsis={{ tooltip: url }} copyable>
				{url}
			</Typography.Text>
		),
	},
	{
		title: '创建时间',
		width: 180,
		render: (_: any, record: ImageAssetRow) => <Tag>{dayjs(record.createdAt).format('YYYY-MM-DD HH:mm:ss')}</Tag>,
	},
	{
		title: '操作',
		key: 'actions',
		width: 120,
		render: (_: any, record: ImageAssetRow) => (
			<Space>
				<Button type="link" size="small" danger onClick={() => props.onDelete(record.id)}>
					删除
				</Button>
			</Space>
		),
	},
]
