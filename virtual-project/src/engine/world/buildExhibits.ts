import * as THREE from 'three'
import { loadGLTF } from '../assets/gltf'
import type { ExhibitMeta } from '../types'

export interface ExhibitObject {
  id: string
  root: THREE.Object3D
  meshes: THREE.Mesh[]
  position: { x: number; z: number }
}

const PEDESTAL_TOP_Y = 1.0 // pedestal height

export async function buildExhibits(
  scene: THREE.Scene,
  exhibits: ExhibitMeta[],
): Promise<{ objects: ExhibitObject[]; interactables: THREE.Mesh[] }> {
  const objects: ExhibitObject[] = []
  const interactables: THREE.Mesh[] = []

  await Promise.all(
    exhibits.map(async (meta) => {
      try {
        const gltf = await loadGLTF(meta.modelUrl)
        const root = gltf.scene

        // Auto-scale to fit ~1.5m height
        const box = new THREE.Box3().setFromObject(root)
        const size = new THREE.Vector3()
        box.getSize(size)
        const maxDim = Math.max(size.x, size.y, size.z)
        const targetHeight = 1.4
        const scale = targetHeight / maxDim
        root.scale.setScalar(scale)

        // Re-compute bounding box after scaling to place on pedestal
        const box2 = new THREE.Box3().setFromObject(root)
        const minY = box2.min.y
        const offsetY = PEDESTAL_TOP_Y - minY

        // Place at pedestal xz (viewPoint.x is same as exhibit x; z derived from viewpoint side)
        const pedestalX = meta.viewPoint.x
        const pedestalZ = meta.viewPoint.z > 0 ? 4 : -5
        root.position.set(pedestalX, offsetY, pedestalZ)

        root.userData.exhibitId = meta.id

        root.castShadow = true
        root.receiveShadow = true

        // Collect all meshes and tag them
        const meshes: THREE.Mesh[] = []
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh
            mesh.castShadow = true
            mesh.receiveShadow = true
            mesh.userData.exhibitId = meta.id
            meshes.push(mesh)
            interactables.push(mesh)
          }
        })

        scene.add(root)
        objects.push({ id: meta.id, root, meshes, position: { x: pedestalX, z: pedestalZ } })
      } catch (err) {
        console.warn(`Failed to load exhibit ${meta.id}:`, err)
      }
    }),
  )

  return { objects, interactables }
}
