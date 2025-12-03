import { register } from '@/services/auth'
import { PrismaClient } from '@prisma/client'

// 种子脚本使用独立的 PrismaClient 实例
const prisma = new PrismaClient()

async function main() {
	console.log('开始执行 seed 数据...')

	const res = await register('admin', 'Admin123!')

	if (res.code === 0) {
		console.log(res.message)
	} else {
		console.log(res.message)
	}
}

main()
	.catch((e) => {
		console.error('Seed 执行失败:', e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
