'use client'

import { Card, Col, Row, Statistic } from 'antd'

export default function Admin() {
	return (
		<div>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
				<h1>仪表板111</h1>
			</div>

			<Row gutter={16} style={{ marginBottom: 24 }}>
				<Col span={6}>
					<Card>
						<Statistic title="总用户数" value={1128} />
					</Card>
				</Col>
				<Col span={6}>
					<Card>
						<Statistic title="今日访问" value={93} />
					</Card>
				</Col>
				<Col span={6}>
					<Card>
						<Statistic title="订单总数" value={4567} />
					</Card>
				</Col>
				<Col span={6}>
					<Card>
						<Statistic title="收入总额" value={112893} precision={2} prefix="¥" />
					</Card>
				</Col>
			</Row>

			<Row gutter={16}>
				<Col span={12}>
					<Card title="最近活动" variant="borderless">
						<p>用户 张三 创建了新订单</p>
						<p>系统备份已完成</p>
						<p>新用户 李四 注册成功</p>
					</Card>
				</Col>
				<Col span={12}>
					<Card title="系统状态" variant="borderless">
						<p>服务器状态：正常</p>
						<p>数据库连接：正常</p>
						<p>缓存服务：正常</p>
					</Card>
				</Col>
			</Row>
		</div>
	)
}
