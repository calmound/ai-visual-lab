import { useEffect, useRef } from 'react'
import { useShowroomStore } from '../../store/useShowroomStore'

const ROOM_W = 28
const ROOM_D = 22
const MAP_W = 220
const MAP_H = Math.round(MAP_W * (ROOM_D / ROOM_W))

const EXHIBITS_POS = [
  { x: -8, z: -5 },
  { x:  0, z: -5 },
  { x:  8, z: -5 },
  { x: -8, z:  4 },
  { x:  0, z:  4 },
  { x:  8, z:  4 },
]

function worldToMap(wx: number, wz: number) {
  const mx = ((wx + ROOM_W / 2) / ROOM_W) * MAP_W
  const my = ((wz + ROOM_D / 2) / ROOM_D) * MAP_H
  return { mx, my }
}

export default function MiniMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const player = useShowroomStore((s) => s.player)
  const selectedId = useShowroomStore((s) => s.selectedExhibitId)
  const exhibits = useShowroomStore((s) => s.exhibits)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    ctx.clearRect(0, 0, MAP_W, MAP_H)

    // Room background
    ctx.fillStyle = 'rgba(30, 30, 50, 0.9)'
    ctx.fillRect(0, 0, MAP_W, MAP_H)

    // Room border
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1
    ctx.strokeRect(0, 0, MAP_W, MAP_H)

    // Exhibit dots
    exhibits.forEach((ex, i) => {
      const pos = EXHIBITS_POS[i]
      if (!pos) return
      const { mx, my } = worldToMap(pos.x, pos.z)
      ctx.beginPath()
      ctx.arc(mx, my, 5, 0, Math.PI * 2)
      ctx.fillStyle = ex.id === selectedId ? '#f59e0b' : 'rgba(251, 191, 36, 0.7)'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 0.5
      ctx.stroke()
    })

    // Player arrow
    const { mx, my } = worldToMap(player.position.x, player.position.z)
    ctx.save()
    ctx.translate(mx, my)
    ctx.rotate(player.yaw)
    ctx.beginPath()
    ctx.moveTo(0, -8)
    ctx.lineTo(-5, 6)
    ctx.lineTo(0, 3)
    ctx.lineTo(5, 6)
    ctx.closePath()
    ctx.fillStyle = '#60a5fa'
    ctx.fill()
    ctx.restore()
  }, [player, selectedId, exhibits])

  return (
    <div className="p-3">
      <p className="text-xs text-zinc-400 mb-2 uppercase tracking-wider">展厅地图</p>
      <canvas
        ref={canvasRef}
        width={MAP_W}
        height={MAP_H}
        className="rounded border border-zinc-700 w-full"
      />
    </div>
  )
}
