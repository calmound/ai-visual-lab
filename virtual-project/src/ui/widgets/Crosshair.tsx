import { useShowroomStore } from '../../store/useShowroomStore'

export default function Crosshair() {
  const locked = useShowroomStore((s) => s.pointerLocked)
  if (!locked) return null

  return (
    <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-10">
      <div className="relative w-6 h-6">
        <div className="absolute top-1/2 left-0 right-0 h-px bg-white opacity-80 -translate-y-1/2" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white opacity-80 -translate-x-1/2" />
        <div className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full bg-white opacity-80 -translate-x-1/2 -translate-y-1/2" />
      </div>
    </div>
  )
}
