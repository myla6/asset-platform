'use client'

import ParticleBackground from '@/components/ParticleBackground'
import { createZodFormValidator } from '@/lib/zodAntdResolver'
import { loginSchema } from '@/model/auth'
import { login } from '@/services/auth'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { Button, Card, Form, Input, message } from 'antd'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

// 创建表单验证器
const formValidators = createZodFormValidator(loginSchema)

export default function Login() {
	const [form] = Form.useForm()
	const router = useRouter()
	const [loading, setLoading] = useState(false)
	const [messageApi, contextHolder] = message.useMessage()

	const onFinish = async (values: { username: string; password: string }) => {
		setLoading(true)
		try {
			const result = await login(values.username, values.password)

			if (result.code === 0) {
				messageApi.success('登录成功!')
				// 登录成功后跳转到管理页面
				router.push('/admin')
			} else {
				messageApi.error(result.message)
			}
		} catch (error) {
			console.error('Login error:', error)
			messageApi.error('登录过程中发生错误，请稍后重试')
		} finally {
			setLoading(false)
		}
	}

	return (
		<main className="min-h-screen flex items-center justify-center relative overflow-hidden">
			{contextHolder}
			{/* 粒子背景 */}
			<ParticleBackground />

			{/* 登录卡片 */}
			<div className="relative z-10">
				<Card
					className="w-full max-w-md shadow-2xl backdrop-blur-sm bg-white/90 border-0"
					title={<div className="text-center text-2xl font-bold text-gray-800">奇觅素材中台</div>}
				>
					<Form form={form} name="login" onFinish={onFinish} layout="vertical">
						<Form.Item label="用户名" name="username" rules={[formValidators.username]}>
							<Input prefix={<UserOutlined className="text-gray-400" />} placeholder="请输入用户名" size="large" />
						</Form.Item>

						<Form.Item label="密码" name="password" rules={[formValidators.password]}>
							<Input.Password
								prefix={<LockOutlined className="text-gray-400" />}
								placeholder="请输入密码"
								size="large"
							/>
						</Form.Item>

						<Form.Item>
							<Button type="primary" htmlType="submit" className="w-full" size="large" loading={loading}>
								{loading ? '登录中...' : '登录'}
							</Button>
						</Form.Item>
					</Form>
				</Card>
			</div>
		</main>
	)
}
