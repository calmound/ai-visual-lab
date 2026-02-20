import * as THREE from 'three'

const MOVE_SPEED = 5       // m/s
const SPRINT_MULT = 2
const PITCH_LIMIT = (85 * Math.PI) / 180

export class PointerLockFPS {
  yaw = 0
  pitch = 0
  locked = false

  private keys: Record<string, boolean> = {}
  private canvas: HTMLCanvasElement
  private onLockChange: (locked: boolean) => void

  constructor(canvas: HTMLCanvasElement, onLockChange: (locked: boolean) => void) {
    this.canvas = canvas
    this.onLockChange = onLockChange

    canvas.addEventListener('click', this.requestLock)
    document.addEventListener('pointerlockchange', this.handleLockChange)
    document.addEventListener('mousemove', this.handleMouseMove)
    document.addEventListener('keydown', this.handleKeyDown)
    document.addEventListener('keyup', this.handleKeyUp)
  }

  private requestLock = () => {
    if (!this.locked) {
      this.canvas.requestPointerLock()
    }
  }

  private handleLockChange = () => {
    this.locked = document.pointerLockElement === this.canvas
    this.onLockChange(this.locked)
  }

  private handleMouseMove = (e: MouseEvent) => {
    if (!this.locked) return
    const sensitivity = 0.002
    this.yaw -= e.movementX * sensitivity
    this.pitch -= e.movementY * sensitivity
    this.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, this.pitch))
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true
  }

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false
  }

  /** Returns desired XZ displacement (not yet collision-resolved) */
  getMoveDelta(dt: number): { x: number; z: number } {
    if (!this.locked) return { x: 0, z: 0 }

    const speed = MOVE_SPEED * (this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? SPRINT_MULT : 1)
    const dist = speed * dt

    let dx = 0
    let dz = 0

    const sinYaw = Math.sin(this.yaw)
    const cosYaw = Math.cos(this.yaw)

    if (this.keys['KeyW'] || this.keys['ArrowUp']) {
      dx -= sinYaw * dist
      dz -= cosYaw * dist
    }
    if (this.keys['KeyS'] || this.keys['ArrowDown']) {
      dx += sinYaw * dist
      dz += cosYaw * dist
    }
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
      dx -= cosYaw * dist
      dz += sinYaw * dist
    }
    if (this.keys['KeyD'] || this.keys['ArrowRight']) {
      dx += cosYaw * dist
      dz -= sinYaw * dist
    }

    return { x: dx, z: dz }
  }

  /** Apply yaw/pitch to camera */
  applyToCamera(camera: THREE.Camera, pos: THREE.Vector3): void {
    camera.position.copy(pos)
    camera.rotation.order = 'YXZ'
    camera.rotation.y = this.yaw
    camera.rotation.x = this.pitch
  }

  dispose(): void {
    this.canvas.removeEventListener('click', this.requestLock)
    document.removeEventListener('pointerlockchange', this.handleLockChange)
    document.removeEventListener('mousemove', this.handleMouseMove)
    document.removeEventListener('keydown', this.handleKeyDown)
    document.removeEventListener('keyup', this.handleKeyUp)
  }
}
