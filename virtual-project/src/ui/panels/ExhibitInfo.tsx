import { useShowroomStore } from '../../store/useShowroomStore'

export default function ExhibitInfo() {
  const selectedId = useShowroomStore((s) => s.selectedExhibitId)
  const exhibits = useShowroomStore((s) => s.exhibits)
  const clearSelection = useShowroomStore((s) => s.clearSelection)
  const showInfo = useShowroomStore((s) => s.ui.showInfo)

  const exhibit = exhibits.find((e) => e.id === selectedId)

  if (!showInfo || !exhibit) return null

  return (
    <div className="border-t border-zinc-700 p-3">
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-sm font-semibold text-white leading-tight pr-2">{exhibit.name}</h3>
        <button
          onClick={clearSelection}
          className="text-zinc-500 hover:text-white text-xs flex-shrink-0 p-1 -mt-1"
          title="关闭"
        >
          ✕
        </button>
      </div>
      <p className="text-xs text-zinc-400 leading-relaxed">{exhibit.desc}</p>
      <div className="mt-3 flex gap-2">
        <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">展品 #{exhibit.id}</span>
      </div>
    </div>
  )
}
