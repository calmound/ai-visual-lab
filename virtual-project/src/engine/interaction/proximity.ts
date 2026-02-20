const PROXIMITY_DIST = 2.0

export interface ProximityTarget {
  id: string
  x: number
  z: number
}

/**
 * Return the id of the closest exhibit within PROXIMITY_DIST, or null.
 */
export function checkProximity(
  playerX: number,
  playerZ: number,
  targets: ProximityTarget[],
): string | null {
  let nearest: string | null = null
  let minDist = PROXIMITY_DIST

  for (const t of targets) {
    const dx = playerX - t.x
    const dz = playerZ - t.z
    const dist = Math.sqrt(dx * dx + dz * dz)
    if (dist < minDist) {
      minDist = dist
      nearest = t.id
    }
  }

  return nearest
}
