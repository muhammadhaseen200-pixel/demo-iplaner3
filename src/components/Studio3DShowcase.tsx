import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  RotateCw,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Layers,
  MousePointerClick,
} from 'lucide-react';
import type { IPhoneModel } from '../types/product';
import { buildIPhoneModel, computeAppleLogoColor, type IPhone3DParts } from '../three/iphoneBuilder';
import { loadNormalizedGlb, resolveLocalGlbUrl, type LoadedGlbAsset } from '../three/gltfLoader';
import { prefersReducedMotion } from '../utils/format';

interface Studio3DShowcaseProps {
  products: IPhoneModel[];
  selectedModelId: string;
  selectedColorId: string;
  onSelectModel: (modelId: string) => void;
  onSelectColor: (colorId: string) => void;
}

type CameraPresetId = 'hero' | 'front' | 'camera' | 'profile';
type StudioViewMode = 'sketchfab' | 'studio';

interface SketchfabCameraLookAt {
  position: [number, number, number];
  target: [number, number, number];
}

interface SketchfabApi {
  start: (cb?: () => void) => void;
  stop: (cb?: () => void) => void;
  addEventListener: (event: string, cb: () => void) => void;
  getCameraLookAt: (cb: (err: unknown, camera: SketchfabCameraLookAt) => void) => void;
  setCameraLookAt: (
    position: [number, number, number],
    target: [number, number, number],
    duration?: number,
    cb?: (err: unknown) => void
  ) => void;
  setBackground: (
    options: { color?: [number, number, number, number]; transparent?: boolean },
    cb?: () => void
  ) => void;
  recenterCamera: (cb?: (err: unknown) => void) => void;
}

interface SketchfabClient {
  init: (
    uid: string,
    options: Record<string, unknown> & {
      success: (api: SketchfabApi) => void;
      error?: () => void;
    }
  ) => void;
}

declare global {
  interface Window {
    Sketchfab?: new (iframe: HTMLIFrameElement) => SketchfabClient;
  }
}

const CAMERA_PRESETS: { id: CameraPresetId; label: string; pos: [number, number, number] }[] = [
  { id: 'hero', label: '3/4 Studio', pos: [2.75, 0.55, 4.35] },
  { id: 'front', label: 'Display', pos: [0.0, 0.1, 4.9] },
  { id: 'camera', label: 'Camera Array', pos: [-2.1, 1.15, -4.15] },
  { id: 'profile', label: 'Edge Profile', pos: [4.75, 0.15, 0.55] },
];

let sketchfabScriptPromise: Promise<void> | null = null;
function ensureSketchfabScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.Sketchfab) return Promise.resolve();
  if (!sketchfabScriptPromise) {
    sketchfabScriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-sketchfab-viewer-api="true"]'
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Sketchfab API failed')), {
          once: true,
        });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
      script.async = true;
      script.dataset.sketchfabViewerApi = 'true';
      script.onload = () => resolve();
      script.onerror = () => {
        sketchfabScriptPromise = null;
        reject(new Error('Failed to load Sketchfab Viewer API'));
      };
      document.head.appendChild(script);
    });
  }
  return sketchfabScriptPromise;
}

export const Studio3DShowcase: React.FC<Studio3DShowcaseProps> = ({
  products,
  selectedModelId,
  selectedColorId,
  onSelectModel,
  onSelectColor,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sketchfabIframeRef = useRef<HTMLIFrameElement>(null);
  const sketchfabApiRef = useRef<SketchfabApi | null>(null);
  const sketchfabBasePoseRef = useRef<SketchfabCameraLookAt | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const partsRef = useRef<IPhone3DParts | null>(null);
  const localGlbRef = useRef<LoadedGlbAsset | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const explodedTargetRef = useRef(0);
  const autoRotateRef = useRef(!prefersReducedMotion());
  const isInViewRef = useRef(false);
  const isScrollingRef = useRef(false);
  const isSoftwareGlRef = useRef(false);
  const prevModelIdRef = useRef<string>(selectedModelId);
  const prevGlbUrlRef = useRef<string | null>(null);

  const [viewMode, setViewMode] = useState<StudioViewMode>('sketchfab');
  const [sketchfabReady, setSketchfabReady] = useState(false);
  const [sketchfabError, setSketchfabError] = useState(false);
  const [sketchfabInteractive, setSketchfabInteractive] = useState(false);
  const [localGlbUrl, setLocalGlbUrl] = useState<string | null>(null);

  const [autoRotate, setAutoRotate] = useState(!prefersReducedMotion());
  const [wheelZoom, setWheelZoom] = useState(false);
  const [exploded, setExploded] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const activeModel = products.find((p) => p.id === selectedModelId) ?? products[0];
  const activeColor =
    activeModel.colorOptions.find((c) => c.id === selectedColorId) ?? activeModel.colorOptions[0];
  const activeUid =
    activeColor.sketchfabUid ?? activeModel.colorOptions.find((c) => c.sketchfabUid)?.sketchfabUid;

  const effectiveMode: StudioViewMode =
    localGlbUrl || !activeUid || sketchfabError ? 'studio' : viewMode;

  // Check if a downloaded local .glb file exists in `/models/`
  useEffect(() => {
    let cancelled = false;
    resolveLocalGlbUrl(activeModel.id, activeColor.id, activeUid).then((url) => {
      if (!cancelled) {
        setLocalGlbUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeModel.id, activeColor.id, activeUid]);

  // Escape releases Sketchfab iframe orbit focus so smooth scrolling resumes immediately
  useEffect(() => {
    if (!sketchfabInteractive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSketchfabInteractive(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sketchfabInteractive]);

  // Mount / re-initialize Sketchfab 3D Viewer when in Sketchfab mode
  useEffect(() => {
    if (effectiveMode !== 'sketchfab' || !activeUid) {
      sketchfabApiRef.current = null;
      return;
    }

    const iframe = sketchfabIframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    setSketchfabReady(false);
    setSketchfabError(false);
    sketchfabApiRef.current = null;
    sketchfabBasePoseRef.current = null;

    ensureSketchfabScript()
      .then(() => {
        if (cancelled || !window.Sketchfab || !sketchfabIframeRef.current) return;
        const client = new window.Sketchfab(sketchfabIframeRef.current);
        client.init(activeUid, {
          autostart: 1,
          autospin: autoRotate ? 0.28 : 0,
          transparent: 0,
          ui_theme: 'dark',
          ui_infos: 0,
          ui_controls: 0,
          ui_stop: 0,
          ui_watermark: 0,
          ui_watermark_link: 0,
          ui_inspector: 0,
          ui_ar: 0,
          ui_vr: 0,
          ui_help: 0,
          ui_settings: 0,
          ui_annotations: 0,
          ui_hint: 0,
          scrollwheel: wheelZoom ? 1 : 0,
          dnt: 1,
          success: (api: SketchfabApi) => {
            if (cancelled) return;
            sketchfabApiRef.current = api;
            api.start();
            api.addEventListener('viewerready', () => {
              if (cancelled) return;
              api.setBackground({ color: [0, 0, 0, 1] });
              setSketchfabReady(true);
              api.getCameraLookAt((err, camera) => {
                if (!err && camera && !cancelled) {
                  sketchfabBasePoseRef.current = {
                    position: [...camera.position] as [number, number, number],
                    target: [...camera.target] as [number, number, number],
                  };
                }
              });
            });
          },
          error: () => {
            if (!cancelled) {
              setSketchfabError(true);
            }
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setSketchfabError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveMode, activeUid, autoRotate, wheelZoom]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
      requestRenderRef.current();
    }
  }, [autoRotate]);

  useEffect(() => {
    const controls = controlsRef.current;
    const domEl = controls?.domElement;
    if (!controls || !domEl) return;
    controls.enableZoom = wheelZoom;
    const ctrlAny = controls as unknown as { _onMouseWheel?: EventListener };
    if (ctrlAny._onMouseWheel) {
      domEl.removeEventListener('wheel', ctrlAny._onMouseWheel);
      if (wheelZoom) {
        domEl.addEventListener('wheel', ctrlAny._onMouseWheel, { passive: false });
      }
    }
    domEl.style.touchAction = wheelZoom ? 'none' : 'pan-y';
  }, [wheelZoom]);

  useEffect(() => {
    explodedTargetRef.current = exploded;
    requestRenderRef.current();
  }, [exploded]);

  // Update Three.js studio model geometry, local GLB asset, or live-swap finishes
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    let cancelled = false;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const clearProcedural = () => {
      if (partsRef.current) {
        scene.remove(partsRef.current.root);
        partsRef.current.dispose();
        partsRef.current = null;
      }
    };

    const clearLocalGlb = () => {
      if (localGlbRef.current) {
        scene.remove(localGlbRef.current.root);
        localGlbRef.current.dispose();
        localGlbRef.current = null;
      }
      prevGlbUrlRef.current = null;
    };

    if (localGlbUrl) {
      if (prevGlbUrlRef.current === localGlbUrl && localGlbRef.current) {
        requestRenderRef.current();
        return;
      }
      clearProcedural();
      clearLocalGlb();

      loadNormalizedGlb(localGlbUrl, maxAniso)
        .then((loaded) => {
          if (cancelled) {
            loaded.dispose();
            return;
          }
          prevGlbUrlRef.current = localGlbUrl;
          localGlbRef.current = loaded;
          scene.add(loaded.root);
          requestRenderRef.current();
        })
        .catch(() => {
          if (!cancelled) {
            setLocalGlbUrl(null);
          }
        });

      return () => {
        cancelled = true;
      };
    }

    clearLocalGlb();

    if (!partsRef.current || prevModelIdRef.current !== activeModel.id) {
      prevModelIdRef.current = activeModel.id;
      clearProcedural();

      const nextParts = buildIPhoneModel(
        activeModel,
        activeColor,
        maxAniso,
        isSoftwareGlRef.current
      );
      partsRef.current = nextParts;
      scene.add(nextParts.root);
    } else {
      const currentParts = partsRef.current;
      currentParts.chassisMaterial.color.set(activeColor.frameHex);
      currentParts.chassisMaterial.roughness = activeColor.finishType === 'titanium' ? 0.24 : 0.2;
      currentParts.rearGlassMaterial.color.set(activeColor.hex);
      currentParts.appleLogoMaterial.color.copy(computeAppleLogoColor(activeColor.hex));
      currentParts.cameraIslandMaterial.color.set(
        activeModel.cameraLayout === 'full-width-plateau' ? activeColor.frameHex : activeColor.hex
      );
      currentParts.ringMaterial.color.set(activeColor.frameHex);
    }

    requestRenderRef.current();

    return () => {
      cancelled = true;
    };
  }, [activeModel, activeColor, localGlbUrl]);

  useEffect(() => {
    const mount = containerRef.current;
    const sectionEl = sectionRef.current;
    if (!mount || !sectionEl) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }
    rendererRef.current = renderer;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || 680;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.04);
    sceneRef.current = scene;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(2.75, 0.55, 4.35);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8.2;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 0.85;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    const ctrlAny = controls as unknown as { _onMouseWheel?: EventListener };
    if (ctrlAny._onMouseWheel) {
      renderer.domElement.removeEventListener('wheel', ctrlAny._onMouseWheel);
    }
    renderer.domElement.style.touchAction = 'pan-y';

    controls.addEventListener('start', () => {
      targetCameraPosRef.current = null;
    });

    const hemi = new THREE.HemisphereLight(0xdce6f5, 0x16161a, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.0);
    keyLight.position.set(4.5, 6.0, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe6ecf5, 1.1);
    fillLight.position.set(-4.5, 1.5, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xcdd9eb, 1.7);
    rimLight.position.set(-4.2, 2.8, -5.0);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const parts = buildIPhoneModel(activeModel, activeColor, maxAniso, isSoftwareGl);
    partsRef.current = parts;
    scene.add(parts.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let currentExplode = 0;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;
    let scrollResumeTimer = 0;
    const _targetVec = new THREE.Vector3();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(delta: number) {
      const activeParts = partsRef.current;
      if (activeParts) {
        const expTarget = explodedTargetRef.current;
        currentExplode = THREE.MathUtils.damp(currentExplode, expTarget, 7, delta);
        const baseZ = activeParts.bodyDepth / 2 + 0.008;
        activeParts.screenAssembly.position.z = currentExplode * 0.42;
        activeParts.rearGlassMesh.position.z = -baseZ - currentExplode * 0.34;
        activeParts.cameraAssembly.position.z = -(baseZ + 0.001) - currentExplode * 0.62;
      }

      if (targetCameraPosRef.current) {
        _targetVec.copy(targetCameraPosRef.current);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetVec.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetVec.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetVec.z, 6, delta);
        if (camera.position.distanceTo(_targetVec) < 0.015) {
          camera.position.copy(_targetVec);
          targetCameraPosRef.current = null;
        }
      }

      controls.update();
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        renderDirty = false;
        stepScene(delta);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          const canLoop = isInViewRef.current && !isScrollingRef.current;
          const stillAnimating =
            canLoop &&
            ((!isSoftwareGl && controls.autoRotate) ||
              targetCameraPosRef.current !== null ||
              Math.abs(currentExplode - explodedTargetRef.current) > 0.002);
          if (renderDirty || stillAnimating) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', () => {
      if (!controls.autoRotate || isSoftwareGl) {
        requestRender();
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewRef.current = Boolean(entry?.isIntersecting);
        if (isInViewRef.current) {
          lastTime = performance.now();
          requestRender();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(sectionEl);

    const onPageScroll = () => {
      isScrollingRef.current = true;
      window.clearTimeout(scrollResumeTimer);
      scrollResumeTimer = window.setTimeout(() => {
        isScrollingRef.current = false;
        if (isInViewRef.current) {
          lastTime = performance.now();
          requestRender();
        }
      }, 140);
    };
    window.addEventListener('scroll', onPageScroll, { passive: true });

    const handleResize = () => {
      if (!mount || disposed) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    renderer.render(scene, camera);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.clearTimeout(scrollResumeTimer);
      observer.disconnect();
      window.removeEventListener('scroll', onPageScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      partsRef.current?.dispose();
      partsRef.current = null;
      localGlbRef.current?.dispose();
      localGlbRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      envTarget.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applySketchfabPreset = (presetId: CameraPresetId) => {
    const api = sketchfabApiRef.current;
    const base = sketchfabBasePoseRef.current;
    if (!api || !base) return;

    const dx = base.position[0] - base.target[0];
    const dy = base.position[1] - base.target[1];
    const dz = base.position[2] - base.target[2];
    const isZUp = Math.abs(dy) >= Math.abs(dz);

    if (presetId === 'hero') {
      api.setCameraLookAt(base.position, base.target, 0.7);
      return;
    }

    const angleMap: Record<Exclude<CameraPresetId, 'hero'>, number> = {
      front: 0.35,
      profile: Math.PI / 2,
      camera: Math.PI,
    };
    const theta = angleMap[presetId];
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    if (isZUp) {
      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;
      const nextPos: [number, number, number] = [
        base.target[0] + rx,
        base.target[1] + ry,
        base.target[2] + dz,
      ];
      api.setCameraLookAt(nextPos, base.target, 0.7);
    } else {
      const rx = dx * cos + dz * sin;
      const rz = -dx * sin + dz * cos;
      const nextPos: [number, number, number] = [
        base.target[0] + rx,
        base.target[1] + dy,
        base.target[2] + rz,
      ];
      api.setCameraLookAt(nextPos, base.target, 0.7);
    }
  };

  const handlePresetClick = (preset: { id: CameraPresetId; pos: [number, number, number] }) => {
    setActivePreset(preset.id);
    if (effectiveMode === 'sketchfab') {
      setSketchfabInteractive(true);
      applySketchfabPreset(preset.id);
      return;
    }
    targetCameraPosRef.current = new THREE.Vector3(...preset.pos);
    requestRenderRef.current();
  };

  const handleZoom = (factor: number) => {
    if (effectiveMode === 'sketchfab') {
      const api = sketchfabApiRef.current;
      if (!api) return;
      api.getCameraLookAt((err, cam) => {
        if (err || !cam) return;
        const vx = cam.position[0] - cam.target[0];
        const vy = cam.position[1] - cam.target[1];
        const vz = cam.position[2] - cam.target[2];
        const base = sketchfabBasePoseRef.current;
        const baseDist = base
          ? Math.hypot(
              base.position[0] - base.target[0],
              base.position[1] - base.target[1],
              base.position[2] - base.target[2]
            )
          : Math.hypot(vx, vy, vz);
        const curDist = Math.max(Math.hypot(vx, vy, vz), 0.001);
        const nextDist = THREE.MathUtils.clamp(curDist * factor, baseDist * 0.45, baseDist * 2.1);
        const scale = nextDist / curDist;
        api.setCameraLookAt(
          [cam.target[0] + vx * scale, cam.target[1] + vy * scale, cam.target[2] + vz * scale],
          cam.target,
          0.4
        );
      });
      return;
    }
    const cam = cameraRef.current;
    if (!cam) return;
    targetCameraPosRef.current = null;
    const dir = cam.position.clone().normalize();
    const currentDist = cam.position.length();
    const nextDist = THREE.MathUtils.clamp(currentDist * factor, 2.8, 8.2);
    cam.position.copy(dir.multiplyScalar(nextDist));
    controlsRef.current?.update();
    requestRenderRef.current();
  };

  const handleResetView = () => {
    setActivePreset('hero');
    if (effectiveMode === 'sketchfab') {
      const api = sketchfabApiRef.current;
      if (!api) return;
      if (sketchfabBasePoseRef.current) {
        api.setCameraLookAt(
          sketchfabBasePoseRef.current.position,
          sketchfabBasePoseRef.current.target,
          0.65
        );
      } else {
        api.recenterCamera();
      }
      return;
    }
    setExploded(0);
    targetCameraPosRef.current = new THREE.Vector3(2.75, 0.55, 4.35);
    requestRenderRef.current();
  };

  return (
    <section
      ref={sectionRef}
      id="studio-3d"
      onMouseLeave={() => {
        if (effectiveMode === 'sketchfab') {
          setSketchfabInteractive(false);
        }
      }}
      className="relative h-[88vh] min-h-[640px] w-full overflow-hidden border-t border-white/[0.06] bg-[#000000]"
      aria-label="Interactive 3D iPhone Studio"
    >
      {/* Local Three.js WebGL2 Stage (active for Studio Layers or local downloaded .glb files) */}
      <div
        className={`absolute inset-0 h-full w-full ${
          effectiveMode === 'studio' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={effectiveMode !== 'studio'}
      >
        {!contextLost ? (
          <div
            ref={containerRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#08080A] px-6 text-center">
            <img
              src={activeModel.image}
              alt={activeModel.name}
              referrerPolicy="no-referrer"
              className="max-h-72 object-contain"
            />
            <p className="mt-4 text-sm text-zinc-400">
              Interactive 3D preview is unavailable in this browser context.
            </p>
          </div>
        )}
      </div>

      {/* Interactive 3D Viewport */}
      {effectiveMode === 'sketchfab' && activeUid && (
        <div className="absolute inset-0 h-full w-full bg-[#000000]">
          <iframe
            key={activeUid}
            ref={sketchfabIframeRef}
            title={`${activeModel.name} — ${activeColor.name} 3D Model`}
            allow="autoplay; fullscreen; xr-spatial-tracking"
            className={`h-full w-full border-0 transition-opacity duration-500 ${
              sketchfabReady ? 'opacity-100' : 'opacity-0'
            } ${sketchfabInteractive ? 'pointer-events-auto' : 'pointer-events-none'}`}
          />

          {/* Smooth Scroll Protection Overlay (prevents mouse wheel trapping during page glide) */}
          {!sketchfabInteractive && (
            <button
              type="button"
              onClick={() => setSketchfabInteractive(true)}
              aria-label="Click viewport to orbit 3D model"
              className="group absolute inset-0 z-[5] flex items-center justify-center bg-transparent cursor-grab"
            >
              <span className="mt-52 inline-flex items-center gap-2 border border-white/15 bg-[#0B0B0E]/90 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-zinc-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <MousePointerClick className="h-3.5 w-3.5 text-white" />
                Click to Orbit 3D Model · Scroll Passes Freely
              </span>
            </button>
          )}

          {!sketchfabReady && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#000000]">
              <div className="h-9 w-9 animate-spin rounded-full border border-white/15 border-t-white" />
              <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-zinc-400">
                Loading {activeModel.name} · {activeColor.name}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Top-Left Minimal Spec Readout */}
      <div className="pointer-events-none absolute top-7 left-6 z-10 max-w-md sm:top-10 sm:left-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
          {effectiveMode === 'studio' && !localGlbUrl
            ? `Exploded Layers · ${activeModel.releaseYear} Architecture`
            : `Interactive 3D Studio · ${activeModel.releaseYear} Architecture`}
        </p>
        <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-silver-gradient sm:text-3xl">
          {activeModel.name}
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          {activeColor.name} · Drag to rotate 360° · Use + / − or Wheel Zoom
        </p>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-auto absolute bottom-5 left-1/2 z-10 w-[min(980px,95vw)] -translate-x-1/2">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="flex h-8 items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0B0B0E] px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-300 transition-colors hover:text-white cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="border border-white/15 bg-[#0B0B0E]/95 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.8)] sm:px-5 sm:py-4">
            <div className="flex flex-col gap-3.5">
              {/* Row 1: Generation 11-18 + Duo Model Switcher + Finish Swatches */}
              <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {products.map((p) => {
                    const isSelected = p.id === activeModel.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectModel(p.id)}
                        className={`px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-white text-[#050505]'
                            : 'border border-white/10 bg-[#121216] text-zinc-300 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {p.name.replace('iPhone ', '')}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-[11px] uppercase tracking-[0.15em] text-zinc-400">
                    Finish
                  </span>
                  <div className="flex items-center gap-2">
                    {activeModel.colorOptions.map((c) => {
                      const active = c.id === activeColor.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectColor(c.id)}
                          aria-label={`Select ${c.name} finish in 3D`}
                          title={c.name}
                          className={`h-6 w-6 rounded-full transition-transform cursor-pointer ${
                            active
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0B0B0E] scale-105'
                              : 'ring-1 ring-white/25 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Mode Switcher + Camera Presets + Exploded Layers + Playback/Zoom */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeUid && !localGlbUrl && (
                    <div className="mr-1.5 flex items-center border border-white/15 bg-[#121216] p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode('sketchfab');
                          setSketchfabError(false);
                        }}
                        className={`px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          effectiveMode === 'sketchfab'
                            ? 'bg-white text-[#050505]'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Studio 3D
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('studio')}
                        className={`px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          effectiveMode === 'studio'
                            ? 'bg-white text-[#050505]'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Exploded Layers
                      </button>
                    </div>
                  )}

                  {CAMERA_PRESETS.map((preset) => {
                    const isActive = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        className={`px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'border border-white/50 bg-white/12 text-white'
                            : 'border border-white/10 text-zinc-400 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {effectiveMode === 'studio' && !localGlbUrl && (
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-3.5 w-3.5 text-zinc-400" />
                    <label
                      htmlFor="exploded-slider"
                      className="text-[11px] uppercase tracking-[0.14em] text-zinc-400"
                    >
                      Layers
                    </label>
                    <input
                      id="exploded-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={exploded}
                      onChange={(e) => setExploded(parseFloat(e.target.value))}
                      className="h-1 w-24 accent-white cursor-pointer sm:w-28"
                    />
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setWheelZoom((prev) => {
                        const next = !prev;
                        if (next && effectiveMode === 'sketchfab') {
                          setSketchfabInteractive(true);
                        }
                        return next;
                      })
                    }
                    aria-pressed={wheelZoom}
                    title="Toggle mouse-wheel zoom inside 3D viewport"
                    className={`flex h-8 items-center gap-1 border px-2.5 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      wheelZoom
                        ? 'border-white bg-white text-[#050505] font-medium'
                        : 'border-white/12 text-zinc-300 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <span className="hidden sm:inline">Wheel Zoom</span>
                    <span className="sm:hidden">Zoom</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    aria-label={autoRotate ? 'Pause auto-rotation' : 'Start auto-rotation'}
                    title={autoRotate ? 'Pause rotation' : 'Auto rotate'}
                    className="flex h-8 items-center gap-1.5 border border-white/12 px-2.5 text-xs text-zinc-300 hover:border-white/35 hover:text-white cursor-pointer"
                  >
                    {autoRotate ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <RotateCw className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">{autoRotate ? 'Pause' : 'Rotate'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoom(0.84)}
                    aria-label="Zoom in"
                    title="Zoom in"
                    className="flex h-8 w-8 items-center justify-center border border-white/12 text-zinc-300 hover:border-white/35 hover:text-white cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoom(1.18)}
                    aria-label="Zoom out"
                    title="Zoom out"
                    className="flex h-8 w-8 items-center justify-center border border-white/12 text-zinc-300 hover:border-white/35 hover:text-white cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset 3D view"
                    title="Reset view"
                    className="flex h-8 w-8 items-center justify-center border border-white/12 text-zinc-300 hover:border-white/35 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
