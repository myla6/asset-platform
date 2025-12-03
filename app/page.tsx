import { redirect } from 'next/navigation'

export default function Home() {
	// 临时重定向到 /admin 页面
	redirect('/admin')
}
