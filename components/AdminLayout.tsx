'use client'

import { isAuthenticated, logout } from '@/services/auth'
import {
	BellOutlined,
	DashboardOutlined,
	FontSizeOutlined,
	LogoutOutlined,
	MenuFoldOutlined,
	MenuUnfoldOutlined,
	MutedOutlined,
	PictureOutlined,
	UserOutlined,
} from '@ant-design/icons'
import { Avatar, Button, Dropdown, Layout, Menu, message, Space, theme, Typography } from 'antd'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PropsWithChildren, useEffect, useState } from 'react'

const { Header, Sider, Content } = Layout
const { Title } = Typography

export function AdminLayout({ children }: PropsWithChildren) {
	const [collapsed, setCollapsed] = useState(false)
	const {
		token: { colorBgContainer, borderRadiusLG },
	} = theme.useToken()
	const [messageApi, contextHolder] = message.useMessage()

	const router = useRouter()

	useEffect(() => {
		isAuthenticated().then((isLogin) => {
			if (!isLogin) {
				messageApi.warning('请先登录')
				router.push('/login')
			}
		})
	}, [router, messageApi])

	return (
		<Layout style={{ minHeight: '100vh' }}>
			{contextHolder}
			{/* 左侧菜单栏 */}
			<Sider
				trigger={null}
				collapsible
				collapsed={collapsed}
				style={{
					background: colorBgContainer,
				}}
			>
				{/* Logo 区域 */}
				<div
					style={{
						height: 64,
						display: 'flex',
						alignItems: 'center',
						justifyContent: collapsed ? 'center' : 'flex-start',
						padding: collapsed ? '0' : '0 24px',
						borderBottom: '1px solid #f0f0f0',
					}}
				>
					{!collapsed && (
						<Title level={4} style={{ margin: 0, color: '#1890ff' }}>
							素材中台
						</Title>
					)}
					{collapsed && (
						<div
							style={{
								width: 32,
								height: 32,
								background: '#1890ff',
								borderRadius: 6,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								color: 'white',
								fontWeight: 'bold',
								fontSize: 14,
							}}
						>
							奇
						</div>
					)}
				</div>

				{/* 导航菜单 */}
				<Menu
					mode="inline"
					defaultSelectedKeys={['1']}
					items={[
						{
							key: '1',
							icon: <DashboardOutlined />,
							label: <Link href="/admin">仪表板</Link>,
						},
						{
							key: '2',
							icon: <MutedOutlined />,
							label: <Link href="/admin/timbre">音色管理</Link>,
						},
						{
							key: '3',
							icon: <FontSizeOutlined />,
							label: <Link href="/admin/font">字体管理</Link>,
						},
						{
							key: '4',
							icon: <PictureOutlined />,
							label: <Link href="/admin/image">图片管理</Link>,
						},
					]}
					style={{
						border: 'none',
						marginTop: 8,
					}}
				/>
			</Sider>

			{/* 右侧内容区 */}
			<Layout>
				{/* Header 区域 */}
				<Header
					style={{
						padding: '0 24px',
						background: colorBgContainer,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						borderBottom: '1px solid #f0f0f0',
					}}
				>
					<div style={{ display: 'flex', alignItems: 'center' }}>
						<Button
							type="text"
							icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
							onClick={() => setCollapsed(!collapsed)}
							style={{
								fontSize: '16px',
								width: 64,
								height: 64,
							}}
						/>
					</div>

					<Space size="middle">
						<Button type="text" icon={<BellOutlined />} />
						<Dropdown
							menu={{
								items: [
									{
										key: 'profile',
										icon: <UserOutlined />,
										label: '个人资料',
									},
									{
										type: 'divider' as const,
									},
									{
										key: 'logout',
										icon: <LogoutOutlined />,
										label: (
											<div
												onClick={async () => {
													const res = await logout()
													if (res.code === 0) {
														router.push('/login')
													}
												}}
											>
												退出登录
											</div>
										),
										danger: true,
									},
								],
							}}
							placement="bottomRight"
							arrow
						>
							<Space style={{ cursor: 'pointer' }}>
								<Avatar size="small" icon={<UserOutlined />} />
								<span>管理员</span>
							</Space>
						</Dropdown>
					</Space>
				</Header>

				{/* Content 区域 */}
				<Content
					style={{
						margin: '24px',
						padding: 24,
						minHeight: 280,
						background: colorBgContainer,
						borderRadius: borderRadiusLG,
					}}
				>
					{children}
				</Content>
			</Layout>
		</Layout>
	)
}
