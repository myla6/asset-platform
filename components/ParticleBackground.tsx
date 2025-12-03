'use client'

import { useEffect, useRef } from 'react'

interface Particle {
	x: number
	y: number
	size: number
	speedX: number
	speedY: number
	color: string
}

export default function ParticleBackground() {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const particlesRef = useRef<Particle[]>([])
	const animationRef = useRef<number | null>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return

		const ctx = canvas.getContext('2d')
		if (!ctx) return

		// 设置canvas大小
		const resizeCanvas = () => {
			canvas.width = window.innerWidth
			canvas.height = window.innerHeight
		}

		resizeCanvas()
		window.addEventListener('resize', resizeCanvas)

		// 创建粒子
		const createParticles = () => {
			const particles: Particle[] = []
			const particleCount = Math.min(100, Math.floor((canvas.width * canvas.height) / 20000))

			for (let i = 0; i < particleCount; i++) {
				particles.push({
					x: Math.random() * canvas.width,
					y: Math.random() * canvas.height,
					size: Math.random() * 4 + 2, // 增大粒子大小：2-6像素
					speedX: (Math.random() - 0.5) * 0.5,
					speedY: (Math.random() - 0.5) * 0.5,
					color: `rgba(70, 130, 255, ${Math.random() * 0.6 + 0.4})`, // 更深的蓝色调，更高的不透明度
				})
			}

			return particles
		}

		particlesRef.current = createParticles()

		// 动画循环
		const animate = () => {
			ctx.clearRect(0, 0, canvas.width, canvas.height)

			// 绘制粒子
			particlesRef.current.forEach((particle, index) => {
				// 更新位置
				particle.x += particle.speedX
				particle.y += particle.speedY

				// 边界检查
				if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1
				if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1

				// 绘制粒子
				ctx.beginPath()
				ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
				ctx.fillStyle = particle.color
				ctx.fill()

				// 绘制连线
				for (let j = index + 1; j < particlesRef.current.length; j++) {
					const otherParticle = particlesRef.current[j]
					const distance = Math.sqrt(
						Math.pow(particle.x - otherParticle.x, 2) + Math.pow(particle.y - otherParticle.y, 2),
					)

					if (distance < 120) {
						ctx.beginPath()
						ctx.strokeStyle = `rgba(70, 130, 255, ${0.4 * (1 - distance / 120)})`
						ctx.lineWidth = 1
						ctx.moveTo(particle.x, particle.y)
						ctx.lineTo(otherParticle.x, otherParticle.y)
						ctx.stroke()
					}
				}
			})

			animationRef.current = requestAnimationFrame(animate)
		}

		animate()

		return () => {
			window.removeEventListener('resize', resizeCanvas)
			if (animationRef.current) {
				cancelAnimationFrame(animationRef.current)
			}
		}
	}, [])

	return (
		<canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />
	)
}
