import * as THREE from 'three'

const loader = new THREE.TextureLoader()

function load(url: string, sRGB = false): THREE.Texture {
  const tex = loader.load(url)
  tex.colorSpace = sRGB ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace
  return tex
}

export interface FloorTextures {
  map: THREE.Texture
  normalMap: THREE.Texture
  roughnessMap: THREE.Texture
}

export interface WallTextures {
  map: THREE.Texture
  normalMap: THREE.Texture
  roughnessMap: THREE.Texture
  aoMap: THREE.Texture
}

export function loadFloorTextures(repeat = 8): FloorTextures {
  const map = load('/plane/Marble021_2K-JPG_Color.jpg', true)
  const normalMap = load('/plane/Marble021_2K-JPG_NormalGL.jpg')
  const roughnessMap = load('/plane/Marble021_2K-JPG_Roughness.jpg')

  for (const tex of [map, normalMap, roughnessMap]) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeat, repeat * (22 / 28))
  }

  return { map, normalMap, roughnessMap }
}

export function loadWallTextures(repeatU = 6, repeatV = 2): WallTextures {
  const map = load('/wall/Fabric081C_2K-JPG_Color.jpg', true)
  const normalMap = load('/wall/Fabric081C_2K-JPG_NormalGL.jpg')
  const roughnessMap = load('/wall/Fabric081C_2K-JPG_Roughness.jpg')
  const aoMap = load('/wall/Fabric081C_2K-JPG_AmbientOcclusion.jpg')

  for (const tex of [map, normalMap, roughnessMap, aoMap]) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatU, repeatV)
  }

  return { map, normalMap, roughnessMap, aoMap }
}
