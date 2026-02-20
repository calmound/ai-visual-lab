import * as THREE from 'three'
import { loadFloorTextures, loadWallTextures } from '../assets/textureLoaders'
import type { AABB } from '../types'

const ROOM_W = 28   // x
const ROOM_D = 22   // z
const ROOM_H = 5    // y
const WALL_T = 0.3  // wall thickness

export interface RoomResult {
  group: THREE.Group
  obstacles: AABB[]
  pedestalPositions: Array<{ x: number; z: number }>
}

const pedestalLayout: Array<{ x: number; z: number }> = [
  { x: -8, z: -5 },
  { x:  0, z: -5 },
  { x:  8, z: -5 },
  { x: -8, z:  4 },
  { x:  0, z:  4 },
  { x:  8, z:  4 },
]

export function buildRoom(scene: THREE.Scene): RoomResult {
  const group = new THREE.Group()
  const obstacles: AABB[] = []

  // ---- Floor ----
  const floorTex = loadFloorTextures(8)
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    normalMap: floorTex.normalMap,
    roughnessMap: floorTex.roughnessMap,
    roughness: 1,
    metalness: 0,
  })
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM_W, 0.1, ROOM_D),
    floorMat,
  )
  floorMesh.position.y = -0.05
  floorMesh.receiveShadow = true
  group.add(floorMesh)

  // ---- Ceiling ----
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.9 })
  const ceilMesh = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.1, ROOM_D), ceilMat)
  ceilMesh.position.y = ROOM_H + 0.05
  group.add(ceilMesh)

  // ---- Walls ----
  const wallTex = loadWallTextures(6, 2)
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    normalMap: wallTex.normalMap,
    roughnessMap: wallTex.roughnessMap,
    aoMap: wallTex.aoMap,
    roughness: 1,
    metalness: 0,
  })

  const wallDefs = [
    // [posX, posY, posZ, geoW, geoD]  — all walls, y centered at ROOM_H/2
    { pos: [0, ROOM_H / 2, -(ROOM_D / 2 + WALL_T / 2)] as const, size: [ROOM_W + WALL_T * 2, ROOM_H, WALL_T] as const, tex: { u: 6, v: 2 } },
    { pos: [0, ROOM_H / 2,  (ROOM_D / 2 + WALL_T / 2)] as const, size: [ROOM_W + WALL_T * 2, ROOM_H, WALL_T] as const, tex: { u: 6, v: 2 } },
    { pos: [-(ROOM_W / 2 + WALL_T / 2), ROOM_H / 2, 0] as const, size: [WALL_T, ROOM_H, ROOM_D] as const, tex: { u: 5, v: 2 } },
    { pos: [ (ROOM_W / 2 + WALL_T / 2), ROOM_H / 2, 0] as const, size: [WALL_T, ROOM_H, ROOM_D] as const, tex: { u: 5, v: 2 } },
  ]

  wallDefs.forEach(({ pos, size }) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), wallMat)
    mesh.position.set(...pos)
    mesh.receiveShadow = true
    group.add(mesh)
  })

  // AABB for 4 walls (player collision)
  const pr = 0.4 // player radius buffer
  obstacles.push(
    { minX: -ROOM_W / 2 - WALL_T, maxX: ROOM_W / 2 + WALL_T, minZ: -(ROOM_D / 2 + WALL_T), maxZ: -(ROOM_D / 2) + pr },
    { minX: -ROOM_W / 2 - WALL_T, maxX: ROOM_W / 2 + WALL_T, minZ:  (ROOM_D / 2) - pr,      maxZ:  (ROOM_D / 2 + WALL_T) },
    { minX: -(ROOM_W / 2 + WALL_T), maxX: -(ROOM_W / 2) + pr, minZ: -ROOM_D / 2 - WALL_T, maxZ: ROOM_D / 2 + WALL_T },
    { minX:  (ROOM_W / 2) - pr,     maxX:  (ROOM_W / 2 + WALL_T), minZ: -ROOM_D / 2 - WALL_T, maxZ: ROOM_D / 2 + WALL_T },
  )

  // ---- Pedestals ----
  const pedestalMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.4, metalness: 0.1 })
  pedestalLayout.forEach(({ x, z }) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.65, 1.0, 32),
      pedestalMat,
    )
    mesh.position.set(x, 0.5, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  })

  scene.add(group)
  return { group, obstacles, pedestalPositions: pedestalLayout }
}
