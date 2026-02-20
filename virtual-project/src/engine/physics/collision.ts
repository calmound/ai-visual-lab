import type { CollisionWorld } from '../types'

/**
 * Resolve collision between a circle (player) and AABB obstacles.
 * We check each axis separately (first X, then Z).
 */
export function resolveCollision(
  pos: { x: number; z: number },
  delta: { x: number; z: number },
  world: CollisionWorld,
): { x: number; z: number } {
  const r = world.playerRadius
  let nx = pos.x + delta.x
  let nz = pos.z

  // Test x-axis move
  for (const obs of world.obstacles) {
    const closestX = Math.max(obs.minX, Math.min(nx, obs.maxX))
    const closestZ = Math.max(obs.minZ, Math.min(pos.z, obs.maxZ))
    const dx = nx - closestX
    const dz = pos.z - closestZ
    const dist2 = dx * dx + dz * dz
    if (dist2 < r * r) {
      // Push out on X
      if (nx > (obs.minX + obs.maxX) / 2) {
        nx = obs.maxX + r
      } else {
        nx = obs.minX - r
      }
    }
  }

  nz = pos.z + delta.z

  // Test z-axis move
  for (const obs of world.obstacles) {
    const closestX = Math.max(obs.minX, Math.min(nx, obs.maxX))
    const closestZ = Math.max(obs.minZ, Math.min(nz, obs.maxZ))
    const dx = nx - closestX
    const dz = nz - closestZ
    const dist2 = dx * dx + dz * dz
    if (dist2 < r * r) {
      // Push out on Z
      if (nz > (obs.minZ + obs.maxZ) / 2) {
        nz = obs.maxZ + r
      } else {
        nz = obs.minZ - r
      }
    }
  }

  return { x: nx, z: nz }
}
