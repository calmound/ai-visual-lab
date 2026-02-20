export interface ExhibitMeta {
  id: string
  name: string
  desc: string
  modelUrl: string
  viewPoint: { x: number; y: number; z: number }
  viewYaw: number
}

export interface AABB {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface CollisionWorld {
  obstacles: AABB[]
  playerRadius: number
}
