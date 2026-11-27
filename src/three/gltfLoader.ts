import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

let sharedDraco: DRACOLoader | null = null;
let sharedGltfLoader: GLTFLoader | null = null;

function getGltfLoader(): GLTFLoader {
  if (!sharedGltfLoader) {
    sharedDraco = new DRACOLoader();
    sharedDraco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    sharedDraco.preload();

    sharedGltfLoader = new GLTFLoader();
    sharedGltfLoader.setDRACOLoader(sharedDraco);
  }
  return sharedGltfLoader;
}

export interface LoadedGlbAsset {
  root: THREE.Group;
  dispose: () => void;
}

/**
 * Checks whether a local GLB asset exists in `/models/` without tripping Vite's HTML SPA fallback.
 */
export async function resolveLocalGlbUrl(
  modelId: string,
  colorId: string,
  sketchfabUid?: string
): Promise<string | null> {
  const candidates = [
    sketchfabUid ? `/models/${sketchfabUid}.glb` : null,
    `/models/${modelId}-${colorId}.glb`,
    `/models/${modelId}.glb`,
  ].filter((url): url is string => Boolean(url));

  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && !ct.includes('text/html')) {
        return url;
      }
    } catch {
      // Ignore network/abort errors and continue checking fallback filenames
    }
  }
  return null;
}

/**
 * Loads a local .glb file, centers and scales it to fit the 3D studio stage (~3.25 units tall),
 * and returns a normalized THREE.Group + clean disposer.
 */
export async function loadNormalizedGlb(
  url: string,
  maxAnisotropy = 4
): Promise<LoadedGlbAsset> {
  const loader = getGltfLoader();
  const gltf = await new Promise<Awaited<ReturnType<GLTFLoader['loadAsync']>>>(
    (resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    }
  );

  const wrapper = new THREE.Group();
  const sceneRoot = gltf.scene;

  const box = new THREE.Box3().setFromObject(sceneRoot);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
  const targetHeight = 3.25;
  const scale = targetHeight / maxDim;

  sceneRoot.position.sub(center);
  sceneRoot.scale.setScalar(scale);

  sceneRoot.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (!mat) continue;
        if ('envMapIntensity' in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity = 1.15;
        }
        const texKeys = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'] as const;
        for (const key of texKeys) {
          const tex = (mat as unknown as Record<string, THREE.Texture | null | undefined>)[key];
          if (tex) {
            tex.anisotropy = maxAnisotropy;
            if (key === 'map' || key === 'emissiveMap') {
              tex.colorSpace = THREE.SRGBColorSpace;
            }
          }
        }
      }
    }
  });

  wrapper.add(sceneRoot);

  const dispose = () => {
    sceneRoot.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (!mat) continue;
          for (const value of Object.values(mat)) {
            if (value && typeof value === 'object' && 'isTexture' in value) {
              (value as THREE.Texture).dispose();
            }
          }
          mat.dispose();
        }
      }
    });
  };

  return { root: wrapper, dispose };
}
