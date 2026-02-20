import { useShowroomStore } from '../../store/useShowroomStore'

export default function ExhibitList() {
  const exhibits = useShowroomStore((s) => s.exhibits)
  const selectedId = useShowroomStore((s) => s.selectedExhibitId)
  const navigate = useShowroomStore((s) => s.navigateToExhibit)
  const showList = useShowroomStore((s) => s.ui.showList)
  const toggleList = useShowroomStore((s) => s.toggleList)

  return (
    <div className="border-t border-zinc-700">
      <button
        onClick={toggleList}
        className="w-full flex items-center justify-between px-3 py-2 text-xs text-zinc-400 uppercase tracking-wider hover:text-white transition-colors"
      >
        <span>展品列表</span>
        <span>{showList ? '▲' : '▼'}</span>
      </button>

      {showList && (
        <ul className="pb-2">
          {exhibits.map((ex) => (
            <li key={ex.id}>
              <button
                onClick={() => navigate(ex.id)}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  selectedId === ex.id
                    ? 'bg-amber-500/20 text-amber-300 border-l-2 border-amber-400'
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white border-l-2 border-transparent'
                }`}
              >
                <span className="text-zinc-500 mr-2 text-xs">#{ex.id}</span>
                {ex.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
