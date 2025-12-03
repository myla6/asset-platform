import { platformList } from '@/model/timbre'
import { EditOutlined } from '@ant-design/icons'
import { Gender, Status } from '@prisma/client'
import { Button, Space, Switch } from 'antd'
import dayjs from 'dayjs'
import { AudiosCom } from './components/AudiosCom'
import { OperationModal } from './components/OperationModal'

interface IProps {
	refresh: () => void
	handleUpdateData: ({
		type,
		id,
		status,
		sort,
	}: {
		type: 'delete' | 'toggleStatus' | 'sort'
		id: string
		status?: Status
		sort?: number
	}) => void
}

const GenderMap = {
	MALE: '男',
	FEMALE: '女',
	NEUTRAL: '中性',
}

const PlatformOptions = platformList.map((item) => ({
	label: item.name,
	value: item.platform,
}))

const GenderOptions = [
	{
		label: '男性',
		value: Gender.MALE,
	},
	{
		label: '女性',
		value: Gender.FEMALE,
	},
	{
		label: '中性',
		value: Gender.NEUTRAL,
	},
]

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
	Platform: PlatformOptions,
	Gender: GenderOptions,
	Status: StatusOptions,
}

export const getColumns = (props: IProps) => [
	{
		title: '客户端名称',
		width: 120,
		dataIndex: 'name',
	},
	{
		title: '音色ID',
		dataIndex: 'id',
	},
	{
		title: '渠道',
		dataIndex: 'platformName',
	},
	{
		title: '外部音色代码',
		width: 140,
		dataIndex: 'externalCode',
	},
	{
		title: '音色性别',
		dataIndex: 'gender',
		render: (text: Gender) => <div>{GenderMap[text]}</div>,
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (text: string, record: any) => (
			<Switch
				checked={text === Status.ENABLED}
				checkedChildren="启用"
				unCheckedChildren="禁用"
				onChange={(e) =>
					props.handleUpdateData({ type: 'toggleStatus', id: record.id, status: e ? Status.ENABLED : Status.DISABLED })
				}
			/>
		),
	},
	{
		title: '推荐',
		dataIndex: 'recommended',
		render: (recommended: string) => <div>{recommended ? '是' : '否'}</div>,
	},
	{
		title: '试听音频',
		dataIndex: 'demoUrl',
		render: (text: string, record: any) => (text ? <AudiosCom record={record} /> : '-'),
	},
	{
		title: '排序',
		dataIndex: 'sort',
		// 现在不用分页，直接前端排序就行，我在接口上也实现了后端排
		sorter: (a: any, b: any) => a.sort - b.sort,
		render(text: string, record: any) {
			return (
				<div className="flex items-center group">
					{text}
					<EditOutlined
						className="invisible group-hover:visible cursor-pointer text-[#bbb] text-[16px] ml-[8px]"
						onClick={() => {
							props.handleUpdateData({ type: 'sort', id: record.id, sort: record.sort })
						}}
					/>
				</div>
			)
		},
	},
	{
		title: '创建时间',
		render: (text: string, record: any) => (
			<div className="w-[100px]">{dayjs(record?.createdAt).format('YYYY-MM-DD HH:mm:ss')}</div>
		),
	},
	{
		title: '更新时间',
		render: (text: string, record: any) => (
			<div className="w-[100px]">{dayjs(record?.updatedAt).format('YYYY-MM-DD HH:mm:ss')}</div>
		),
	},
	{
		title: '操作',
		key: 'actions',
		render: (_: any, record: any) => (
			<Space>
				<OperationModal
					trigger={
						<Button type="link" size="small">
							编辑
						</Button>
					}
					onFinish={props.refresh}
					type="edit"
					detailInfo={record}
				/>

				<Button
					type="link"
					size="small"
					danger
					onClick={() => props.handleUpdateData({ type: 'delete', id: record.id })}
				>
					删除
				</Button>
			</Space>
		),
	},
]
