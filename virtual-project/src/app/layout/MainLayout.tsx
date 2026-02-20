import { useEffect, useRef } from 'react'
import { Viewer } from '../../engine/Viewer'
import { useShowroomStore } from '../../store/useShowroomStore'
import MiniMap from '../../ui/widgets/MiniMap'
import Crosshair from '../../ui/widgets/Crosshair'
import ToastHint from '../../ui/widgets/ToastHint'
import ExhibitList from '../../ui/panels/ExhibitList'
import ExhibitInfo from '../../ui/panels/ExhibitInfo'
import HelpPanel from '../../ui/panels/HelpPanel'
import type { ExhibitMeta } from '../../engine/types'

export default function MainLayout() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const viewerRef = useRef<Viewer | null>(null)
  const exhibits = useShowroomStore((s) => s.exhibits)
  const locked = useShowroomStore((s) => s.pointerLocked)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const viewer = new Viewer(canvas)
    viewerRef.current = viewer
    viewer.init(exhibits)

    // Handle navigation events from store
    const handleNavigate = (e: Event) => {
      const exhibit = (e as CustomEvent<ExhibitMeta>).detail
      viewer.navigateTo(exhibit)
    }
    window.addEventListener('navigate-exhibit', handleNavigate)

    return () => {
      window.removeEventListener('navigate-exhibit', handleNavigate)
      viewer.dispose()
      viewerRef.current = null
    }
    // exhibits is stable (static data), safe to ignore dep
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      {/* 3D Canvas */}
      <div className="relative flex-1">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Overlay: click to lock hint */}
        {!locked && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black/60 text-white text-center px-6 py-4 rounded-xl backdrop-blur-sm border border-white/20">
              <p className="text-lg font-semibold mb-1">虚拟展厅</p>
              <p className="text-sm text-zinc-300">点击画面进入第一人称漫游</p>
            </div>
          </div>
        )}

        <Crosshair />
        <ToastHint />
      </div>

      {/* Right sidebar */}
      <aside className="w-64 bg-zinc-900 border-l border-zinc-700 flex flex-col overflow-y-auto">
        <div className="p-3 border-b border-zinc-700">
          <h1 className="text-sm font-bold text-white tracking-wide">虚拟展厅漫游</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Virtual Gallery</p>
        </div>

        <MiniMap />
        <ExhibitList />
        <ExhibitInfo />

        <div className="flex-1" />

        <HelpPanel />
      </aside>
    </div>
  )
}
