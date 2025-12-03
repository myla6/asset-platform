'use client'

import { getTimbreList, updateTimbresSort } from '@/services/timbre'
import { HolderOutlined } from '@ant-design/icons'
import { DndContext, DragEndEvent } from '@dnd-kit/core'
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button, message, Modal, Table } from 'antd'
import React, { ReactHTMLElement, useContext, useEffect, useMemo, useState } from 'react'

interface IModalProps {
	trigger: React.ReactNode
	onRefresh: () => void
}

interface RowContextProps {
	setActivatorNodeRef?: (element: HTMLElement | null) => void
	listeners?: SyntheticListenerMap
}

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
	'data-row-key': string
}

export const HandleSortModal: React.FC<IModalProps> = ({ trigger, onRefresh }) => {
	const [visible, setVisible] = useState(false)
	const [dataSource, setDataSource] = React.useState<any[]>([
		{
			id: '1',
			name: 'xxx',
			status: '1',
		},
		{
			id: '2',
			name: 'xxx1',
			status: '0',
		},
		{
			id: '3',
			name: 'xxx2',
			status: '1',
		},
		{
			id: '4',
			name: 'xxx3',
			status: '0',
		},
		{
			id: '5',
			name: 'xxx4',
			status: '1',
		},
		{
			id: '6',
			name: 'xxx5',
			status: '0',
		},
		{
			id: '7',
			name: 'xxx6',
			status: '1',
		},
		{
			id: '8',
			name: 'xxx7',
			status: '0',
		},
	])
	const [messageApi, contextHolder] = message.useMessage()

	const fetchData = async () => {
		const res = await getTimbreList()
		if (res.code === 0) {
			setDataSource(res.data ?? [])
		}
	}

	const handleCancel = () => {
		setVisible(false)
	}

	const handleOk = async () => {
		const res = await updateTimbresSort(
			dataSource.map((item, index) => ({
				id: item.id,
				sort: index + 1,
			})),
		)
		if (res.code === 0) {
			messageApi.success(res.message)
			setVisible(false)
			onRefresh()
		}
	}

	const RowContext = React.createContext<RowContextProps>({})
	const DragHandle: React.FC = () => {
		const { setActivatorNodeRef, listeners } = useContext(RowContext)
		return (
			<Button
				type="text"
				size="small"
				icon={<HolderOutlined />}
				style={{ cursor: 'move' }}
				ref={setActivatorNodeRef}
				{...listeners}
			/>
		)
	}

	const Row: React.FC<RowProps> = (props) => {
		const { attributes, listeners, setNodeRef, setActivatorNodeRef, transition, transform, isDragging } = useSortable({
			id: props['data-row-key'],
		})

		const style: React.CSSProperties = {
			...props.style,
			transform: CSS.Translate.toString(transform),
			transition,
			...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
		}

		const contextValue = useMemo<RowContextProps>(
			() => ({ setActivatorNodeRef, listeners }),
			[setActivatorNodeRef, listeners],
		)

		return (
			<RowContext.Provider value={contextValue}>
				<tr {...props} ref={setNodeRef} style={style} {...attributes} />
			</RowContext.Provider>
		)
	}

	const onDragEnd = ({ active, over }: DragEndEvent) => {
		if (active.id !== over?.id) {
			setDataSource((prevState) => {
				const activeIndex = prevState.findIndex((record) => record.id === active?.id)
				const overIndex = prevState.findIndex((record) => record.id === over?.id)
				return arrayMove(prevState, activeIndex, overIndex)
			})
		}
	}

	useEffect(() => {
		if (visible) {
			fetchData()
		}
	}, [visible])

	return (
		<>
			{React.cloneElement(trigger as ReactHTMLElement<any>, { onClick: () => setVisible(true) })}
			{contextHolder}
			<Modal title="音色排序" width={600} destroyOnHidden open={visible} onOk={handleOk} onCancel={handleCancel}>
				<DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
					<SortableContext items={dataSource.map((i) => i.id)} strategy={verticalListSortingStrategy}>
						<Table
							className="h-[60vh]"
							rowKey="id"
							components={{ body: { row: Row } }}
							columns={[
								{ key: 'sort', align: 'center', width: 80, render: () => <DragHandle /> },
								{ title: '名称', dataIndex: 'name' },
								{ title: '状态', dataIndex: 'status', render: (text) => (text === 'ENABLED' ? '启用' : '禁用') },
							]}
							dataSource={dataSource}
							pagination={false}
							scroll={{ y: 'calc(60vh - 80px)' }}
						/>
					</SortableContext>
				</DndContext>
			</Modal>
		</>
	)
}
