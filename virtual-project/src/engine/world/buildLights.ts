import * as THREE from 'three'

const EXHIBIT_POSITIONS = [
  { x: -8, z: -5 },
  { x:  0, z: -5 },
  { x:  8, z: -5 },
  { x: -8, z:  4 },
  { x:  0, z:  4 },
  { x:  8, z:  4 },
]

export function buildLights(scene: THREE.Scene): void {
  // Ambient / hemisphere
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.4)
  scene.add(hemi)

  // 4 corner spotlights from ceiling
  const spotPositions = [
    { x: -10, z: -8 },
    { x:  10, z: -8 },
    { x: -10, z:  8 },
    { x:  10, z:  8 },
  ]
  spotPositions.forEach(({ x, z }, i) => {
    const spot = new THREE.SpotLight(0xffffff, 80, 20, Math.PI / 5, 0.3, 1.5)
    spot.position.set(x, 5, z)
    spot.target.position.set(x * 0.3, 0, z * 0.3)
    if (i < 2) {
      spot.castShadow = true
      spot.shadow.mapSize.set(1024, 1024)
      spot.shadow.camera.near = 0.5
      spot.shadow.camera.far = 25
    }
    scene.add(spot)
    scene.add(spot.target)
  })

  // Per-exhibit point lights
  EXHIBIT_POSITIONS.forEach(({ x, z }) => {
    const pt = new THREE.PointLight(0xfff5e0, 1.5, 6, 2)
    pt.position.set(x, 4, z)
    scene.add(pt)
  })
}
