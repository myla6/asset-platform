import { AntdRegistry } from '@ant-design/nextjs-registry'
import '@ant-design/v5-patch-for-react-19'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import type { Metadata } from 'next'
import './globals.css'

dayjs.locale('zh-cn')

export const metadata: Metadata = {
	title: '奇觅素材中台',
	description: '奇觅素材中台',
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="zh-CN" suppressHydrationWarning>
			<body className={`antialiased`}>
				<AntdRegistry>
					<ConfigProvider locale={zhCN}>{children}</ConfigProvider>
				</AntdRegistry>
			</body>
		</html>
	)
}
