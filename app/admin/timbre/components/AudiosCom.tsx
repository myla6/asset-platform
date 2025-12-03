import { CaretRightOutlined, PauseOutlined } from '@ant-design/icons'
import { useAudioPreview } from '../hooks/useAudioPreview'

const AudiosCom = ({ record }: { record: any }) => {
	const { previewingId, isPreviewing, play, toggle } = useAudioPreview()

	const handlePreview = () => {
		if (!record.demoUrl) return
		if (previewingId !== record.id) {
			play(record.id, record.demoUrl)
		} else {
			toggle()
		}
	}

	return (
		<div
			className="w-[32px] h-[32px] flex justify-center items-center bg-[#EFEFEF] cursor-pointer"
			onClick={(e) => {
				e.stopPropagation()
				handlePreview()
			}}
		>
			{previewingId === record.id && isPreviewing ? <PauseOutlined /> : <CaretRightOutlined />}
		</div>
	)
}

export { AudiosCom }
