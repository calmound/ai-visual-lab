import * as THREE from 'three'

const raycaster = new THREE.Raycaster()
const center = new THREE.Vector2(0, 0)
const MAX_PICK_DIST = 5

/**
 * Cast a ray from screen center and return the exhibitId of the first hit mesh
 * that is within MAX_PICK_DIST, or null if nothing is hit.
 */
export function raycastPick(
  camera: THREE.Camera,
  interactables: THREE.Mesh[],
): string | null {
  if (interactables.length === 0) return null

  raycaster.setFromCamera(center, camera)
  const hits = raycaster.intersectObjects(interactables, false)

  for (const hit of hits) {
    if (hit.distance > MAX_PICK_DIST) break
    const id = hit.object.userData.exhibitId as string | undefined
    if (id) return id
  }

  return null
}
