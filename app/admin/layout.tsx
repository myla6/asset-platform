import { AdminLayout } from '@/components/AdminLayout'

import type { Metadata } from 'next'

export const metadata: Metadata = {
	title: '管理页面',
	description: '素材中台',
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<div>
			<AdminLayout>{children}</AdminLayout>
		</div>
	)
}
