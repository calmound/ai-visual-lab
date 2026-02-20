import { useShowroomStore } from '../../store/useShowroomStore'

const HELP_ITEMS = [
  { key: '点击画面', desc: '进入第一人称模式' },
  { key: 'WASD', desc: '前后左右移动' },
  { key: 'Shift + WASD', desc: '加速移动' },
  { key: '鼠标移动', desc: '控制视角朝向' },
  { key: '左键点击', desc: '选择面前的展品' },
  { key: 'ESC', desc: '退出鼠标锁定' },
]

export default function HelpPanel() {
  const showHelp = useShowroomStore((s) => s.ui.showHelp)
  const toggleHelp = useShowroomStore((s) => s.toggleHelp)

  return (
    <div className="border-t border-zinc-700">
      <button
        onClick={toggleHelp}
        className="w-full flex items-center justify-between px-3 py-2 text-xs text-zinc-400 uppercase tracking-wider hover:text-white transition-colors"
      >
        <span>操作说明</span>
        <span>{showHelp ? '▲' : '▼'}</span>
      </button>

      {showHelp && (
        <div className="px-3 pb-3 space-y-1">
          {HELP_ITEMS.map(({ key, desc }) => (
            <div key={key} className="flex items-center gap-2 text-xs">
              <kbd className="bg-zinc-700 text-zinc-200 px-1.5 py-0.5 rounded text-xs font-mono whitespace-nowrap">
                {key}
              </kbd>
              <span className="text-zinc-400">{desc}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
