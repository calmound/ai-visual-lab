import { useShowroomStore } from '../../store/useShowroomStore'

export default function ToastHint() {
  const hoveredId = useShowroomStore((s) => s.hoveredExhibitId)
  const locked = useShowroomStore((s) => s.pointerLocked)
  const exhibits = useShowroomStore((s) => s.exhibits)

  if (!locked || !hoveredId) return null

  const exhibit = exhibits.find((e) => e.id === hoveredId)

  return (
    <div className="pointer-events-none fixed bottom-8 left-0 right-0 flex justify-center z-10">
      <div className="bg-black/70 text-white text-sm px-4 py-2 rounded-full backdrop-blur-sm border border-white/20">
        {exhibit ? (
          <span>
            靠近 <span className="font-semibold text-amber-300">{exhibit.name}</span> · 点击查看详情
          </span>
        ) : (
          <span>点击查看详情</span>
        )}
      </div>
    </div>
  )
}
