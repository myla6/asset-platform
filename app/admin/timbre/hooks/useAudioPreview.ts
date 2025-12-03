import { useRef, useState } from 'react'

export function useAudioPreview() {
	const audioRef = useRef<HTMLAudioElement | null>(null)
	const [previewingId, setPreviewingId] = useState<string | null>(null)
	const [isPreviewing, setIsPreviewing] = useState(false)

	const play = (id: string, url: string, onEnded?: () => void) => {
		if (audioRef.current) {
			audioRef.current.pause()
		}
		const audio = new Audio(url)
		audio.onended = () => {
			setIsPreviewing(false)
			setPreviewingId(null)
			onEnded?.()
		}
		audio.play()
		audioRef.current = audio
		setPreviewingId(id)
		setIsPreviewing(true)
	}

	const toggle = () => {
		if (audioRef.current) {
			if (audioRef.current.paused) {
				audioRef.current.play()
				setIsPreviewing(true)
			} else {
				audioRef.current.pause()
				setIsPreviewing(false)
			}
		}
	}

	const stop = () => {
		if (audioRef.current) {
			audioRef.current.pause()
			audioRef.current = null
		}
		setPreviewingId(null)
		setIsPreviewing(false)
	}

	return {
		previewingId,
		isPreviewing,
		play,
		toggle,
		stop,
	}
}
