import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'

const gltfLoader = new GLTFLoader()

export function loadGLTF(url: string): Promise<GLTF> {
  return gltfLoader.loadAsync(url)
}
