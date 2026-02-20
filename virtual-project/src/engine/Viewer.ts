import * as THREE from 'three'
import { buildRoom } from './world/buildRoom'
import { buildLights } from './world/buildLights'
import { buildExhibits } from './world/buildExhibits'
import { PointerLockFPS } from './controls/PointerLockFPS'
import { resolveCollision } from './physics/collision'
import { raycastPick } from './interaction/raycastPick'
import { checkProximity } from './interaction/proximity'
import type { ExhibitMeta, CollisionWorld } from './types'
import { useShowroomStore } from '../store/useShowroomStore'

const PLAYER_Y = 1.7
const PLAYER_RADIUS = 0.35

export class Viewer {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: PointerLockFPS
  private collisionWorld: CollisionWorld = { obstacles: [], playerRadius: PLAYER_RADIUS }
  private interactables: THREE.Mesh[] = []
  private proximityTargets: Array<{ id: string; x: number; z: number }> = []
  private playerPos = new THREE.Vector3(0, PLAYER_Y, 10)
  private raf = 0
  private lastTime = 0
  private loaded = false

  constructor(private canvas: HTMLCanvasElement) {
    // Scene
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x1a1a2e)
    this.scene.fog = new THREE.Fog(0x1a1a2e, 20, 50)

    // Camera
    this.camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 100)
    this.camera.position.copy(this.playerPos)

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.2

    // Controls
    this.controls = new PointerLockFPS(canvas, (locked) => {
      useShowroomStore.getState().setPointerLocked(locked)
    })

    // Handle click-to-select while locked
    document.addEventListener('mousedown', this.handleMouseDown)
    window.addEventListener('resize', this.handleResize)
  }

  async init(exhibits: ExhibitMeta[]): Promise<void> {
    // Room
    const { obstacles, pedestalPositions } = buildRoom(this.scene)
    this.collisionWorld.obstacles = obstacles

    // Lights
    buildLights(this.scene)

    // Exhibits
    const { objects, interactables } = await buildExhibits(this.scene, exhibits)
    this.interactables = interactables

    // Proximity targets use actual loaded object positions
    this.proximityTargets = objects.map((o) => ({
      id: o.id,
      x: o.position.x,
      z: o.position.z,
    }))

    // Fallback: if no object loaded, use pedestal layout
    if (this.proximityTargets.length === 0) {
      this.proximityTargets = pedestalPositions.map((p, i) => ({
        id: String(i + 1),
        x: p.x,
        z: p.z,
      }))
    }

    this.loaded = true
    this.tick(performance.now())
  }

  private tick = (time: number) => {
    this.raf = requestAnimationFrame(this.tick)
    const dt = Math.min((time - this.lastTime) / 1000, 0.05)
    this.lastTime = time

    if (!this.loaded) return

    // Movement
    const delta = this.controls.getMoveDelta(dt)
    const resolved = resolveCollision(
      { x: this.playerPos.x, z: this.playerPos.z },
      delta,
      this.collisionWorld,
    )
    this.playerPos.x = resolved.x
    this.playerPos.z = resolved.z

    // Apply to camera
    this.controls.applyToCamera(this.camera, this.playerPos)

    // Proximity
    const nearId = checkProximity(this.playerPos.x, this.playerPos.z, this.proximityTargets)
    useShowroomStore.getState().setHovered(nearId)

    // Sync player state
    useShowroomStore.getState().setPlayerTransform(
      { x: this.playerPos.x, y: this.playerPos.y, z: this.playerPos.z },
      this.controls.yaw,
      this.controls.pitch,
    )

    // Render
    this.renderer.render(this.scene, this.camera)
  }

  private handleMouseDown = (e: MouseEvent) => {
    if (!this.controls.locked) return
    if (e.button !== 0) return // left click only

    const hitId = raycastPick(this.camera, this.interactables)
    if (hitId) {
      useShowroomStore.getState().selectExhibit(hitId)
    }
  }

  navigateTo(exhibit: ExhibitMeta): void {
    this.playerPos.set(exhibit.viewPoint.x, PLAYER_Y, exhibit.viewPoint.z)
    this.controls.yaw = exhibit.viewYaw
    this.controls.pitch = 0
  }

  private handleResize = () => {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  dispose(): void {
    cancelAnimationFrame(this.raf)
    this.controls.dispose()
    document.removeEventListener('mousedown', this.handleMouseDown)
    window.removeEventListener('resize', this.handleResize)
    this.renderer.dispose()
  }
}
