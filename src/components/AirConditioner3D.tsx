import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Wind } from 'lucide-react';
import { createAirConditionerModel } from '../scripts/acThreeModel';
import type { ClimateFeature } from '../types/landing';
import { AirWaves } from './AirWaves';
import {
  AcStageWrapper,
  CanvasViewport,
  WebGlFallback,
  WebGlMount,
} from './AirConditioner3D.styles';

interface AirConditioner3DProps {
  activeFeature: ClimateFeature | null;
  isManuallyHovered: boolean;
}

const _targetWorld = new THREE.Vector3();
const _targetLocal = new THREE.Vector3();

function detectSoftwareGl(): boolean {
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
}

export function AirConditioner3D({
  activeFeature,
  isManuallyHovered,
}: AirConditioner3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeFeatureRef = useRef<ClimateFeature | null>(activeFeature);
  const isManuallyHoveredRef = useRef<boolean>(isManuallyHovered);
  const updateDisplayRef = useRef<((tempText: string, active: boolean) => void) | null>(
    null
  );
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const renderOnceRef = useRef<(() => void) | null>(null);
  const displayKeyRef = useRef<string>('');

  useEffect(() => {
    activeFeatureRef.current = activeFeature;
    isManuallyHoveredRef.current = isManuallyHovered;

    const tempText = activeFeature ? '19.5°C' : '22.0°C';
    const displayKey = `${tempText}|${activeFeature !== null}`;
    if (updateDisplayRef.current && displayKeyRef.current !== displayKey) {
      displayKeyRef.current = displayKey;
      updateDisplayRef.current(tempText, activeFeature !== null);
    }

    // Reduced-motion: repaint a single static frame for the new feature.
    renderOnceRef.current?.();

  }, [activeFeature, isManuallyHovered]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const isSoftwareGl = detectSoftwareGl();

    const isSmallScreen = window.innerWidth <= 1024;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        // MSAA on: at the 15fps mobile cap the canvas is small enough
        // that antialiasing costs little and edges/display stay crisp.
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return undefined;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    // Pixel ratio: DPR 1 on a DPR-3.5 phone upscaled the whole AC and
    // blurred the display text. 1.5 on phones / 2 on desktop at the
    // existing fps caps keeps fill cost bounded (~0.35M px/frame mobile).
    renderer.setPixelRatio(
      isSoftwareGl
        ? 1
        : Math.min(
            window.devicePixelRatio || 1,
            window.innerWidth <= 640 ? 1.5 : window.innerWidth <= 1024 ? 1.25 : 2
          )
    );
    renderer.setClearColor(0x000000, 0);
    // Shadow map re-renders the scene into a depth target every frame and
    // PCFSoft samples it in every physical material — the AC floats with
    // no ground plane, so on phones this bought almost nothing visually.
    renderer.shadowMap.enabled = !isSoftwareGl && !isSmallScreen;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(container.clientWidth, 320);
    const initialHeight = Math.max(container.clientHeight, 220);
    renderer.setSize(initialWidth, initialHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      40,
      initialWidth / initialHeight,
      0.1,
      50
    );

    let isMobileLayout = window.innerWidth <= 1024;
    let mobileVisibleHalfHeight = 2.05;
    let mobileVisibleHalfWidth = 2.2;
    let mobileAcScale = 0.78;

    const updateCameraFraming = (w: number, h: number) => {
      isMobileLayout = window.innerWidth <= 1024;
      if (isMobileLayout) {
        const aspect = Math.max(w / Math.max(h, 1), 0.5);
        camera.aspect = aspect;
        const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(40 / 2));
        mobileAcScale = aspect < 1.1 ? 0.8 : 0.88;
        const acFrontHalfWidth = 2.52 * mobileAcScale;
        const acFrontZ = 0.68 * mobileAcScale;
        // AC spans ~72% of stage width on mobile: at 95% it covered the
        // technician's head; 72% keeps it prominent with clearance.
        const minDistForWidth = acFrontHalfWidth / (0.72 * aspect * tanHalfFov);
        const minDistForHeight = (2.15 * mobileAcScale) / (0.94 * tanHalfFov);
        const fitZ = Math.max(
          minDistForWidth + acFrontZ,
          minDistForHeight + acFrontZ,
          5.3
        );
        mobileVisibleHalfHeight = fitZ * tanHalfFov;
        mobileVisibleHalfWidth = mobileVisibleHalfHeight * aspect;
        camera.position.set(0, 0, fitZ);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        return;
      }

      const aspect = Math.max(w / Math.max(h, 1), 0.8);
      camera.aspect = aspect;
      const fitZ = Math.max(4.75, 4.75 * (1.85 / Math.min(aspect, 1.85)));
      camera.position.set(0.14, 0.14, fitZ);
      camera.lookAt(0.14, -0.06, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(initialWidth, initialHeight);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(4.5, 6.2, 5.4);
    keyLight.castShadow = !isSoftwareGl && !isSmallScreen;
    const shadowSize = window.innerWidth <= 1024 ? 512 : 1024;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-5.0, 2.5, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.75);
    fillLight.position.set(-4.2, -1.5, 4.5);
    scene.add(fillLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const acRig = createAirConditionerModel(maxAniso, isSmallScreen);
    acRig.root.scale.setScalar(0.98);
    acRig.root.position.set(0, 0.24, 0);
    scene.add(acRig.root);
    updateDisplayRef.current = acRig.updateDisplay;

    if (activeFeatureRef.current) {
      acRig.updateDisplay('19.5°C', true);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored
    );

    let lastResizeW = initialWidth;
    let lastResizeH = initialHeight;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 140);
      // Mobile URL bar show/hide changes dvh by ~60px while scrolling;
      // reallocating the WebGL drawing buffer on each step janks scroll.
      // Only react to real layout changes (rotation, breakpoint, big jump).
      if (Math.abs(w - lastResizeW) < 24 && Math.abs(h - lastResizeH) < 72) {
        return;
      }
      lastResizeW = w;
      lastResizeH = h;
      updateCameraFraming(w, h);
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let loopActive = false;
    let intersecting = true;
    let lastFrameTime = 0;
    const reducedMotionQuery = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    );

    let currentFlapPitch = 0.25;
    let currentTargetX = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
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

    const tick = () => {
      if (disposed || !loopActive) return;

      // Cap fps on smaller screens; delta-based animation keeps the same
      // speed, the GPU just gets fewer, cheaper frames. Measured on the
      // owner's phone (DPR 3.5): animated hero 21fps/47ms frames vs
      // frozen 61fps/16.4ms — continuous compositing is the budget.
      // Phones (<=640px) get 15fps: slow float/fan/flap still reads fine.
      if (!isSoftwareGl && window.innerWidth <= 1024) {
        const fpsCap = window.innerWidth <= 640 ? 15 : 30;
        const now = performance.now();
        if (now - lastFrameTime < 1000 / fpsCap) {
          frameId = requestAnimationFrame(tick);
          return;
        }
        lastFrameTime = now;
      }

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const feature = activeFeatureRef.current;

      const baseAcY = isMobileLayout
        ? Math.max(
            mobileVisibleHalfHeight * 0.5,
            mobileVisibleHalfHeight - 0.68 * mobileAcScale - 0.02
          )
        : 0.24;
      const baseAcRotY = isMobileLayout ? 0 : -0.48;
      const acScale = isMobileLayout ? mobileAcScale : 0.98;
      acRig.root.scale.setScalar(acScale);
      acRig.root.position.y = baseAcY + Math.sin(elapsed * 1.4) * 0.02;
      acRig.root.rotation.y = baseAcRotY + Math.sin(elapsed * 0.7) * 0.012;
      acRig.root.updateMatrixWorld();

      const fanSpeed = feature ? 9.5 : 2.2;
      acRig.fanDrum.rotation.x -= delta * fanSpeed;

      const targetSpread = isMobileLayout ? mobileVisibleHalfWidth * 0.72 : 2.5;
      const desiredTargetX = feature
        ? ((feature.targetPercentX - 50) / 50) * targetSpread
        : 0;
      currentTargetX = THREE.MathUtils.damp(
        currentTargetX,
        desiredTargetX,
        8,
        delta
      );

      const airflowTargetY = isMobileLayout
        ? -mobileVisibleHalfHeight * 0.98
        : -1.45;
      const airflowTargetZ = isMobileLayout ? 1.15 : 0.75;

      _targetWorld.set(currentTargetX, airflowTargetY + 0.1, airflowTargetZ + 0.2);
      _targetLocal.copy(_targetWorld);
      acRig.root.worldToLocal(_targetLocal);

      const desiredFlapPitch = feature ? feature.bladePitchRad : 0.2;
      currentFlapPitch = THREE.MathUtils.damp(
        currentFlapPitch,
        desiredFlapPitch,
        9,
        delta
      );
      acRig.outerFlapPivot.rotation.x = currentFlapPitch;

      for (let i = 0; i < acRig.vanePivots.length; i++) {
        const pivot = acRig.vanePivots[i];
        if (feature) {
          const perBladeYaw = Math.atan2(
            _targetLocal.x - pivot.position.x * 0.55,
            Math.max(0.45, _targetLocal.z)
          );
          pivot.rotation.y = THREE.MathUtils.damp(
            pivot.rotation.y,
            THREE.MathUtils.clamp(perBladeYaw, -0.85, 0.85),
            10,
            delta
          );
          pivot.rotation.x = THREE.MathUtils.damp(
            pivot.rotation.x,
            0.38,
            10,
            delta
          );
        } else {
          pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, 0, 8, delta);
          pivot.rotation.x = THREE.MathUtils.damp(pivot.rotation.x, 0.05, 8, delta);
        }
      }

      renderer.render(scene, camera);

      if (reducedMotionQuery?.matches) {
        // Static frame only; no continuous loop under reduced motion.
        loopActive = false;
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || loopActive) return;
      if (!intersecting || document.hidden) return;
      loopActive = true;
      clock.getDelta(); // discard time spent paused
      tick();
    };

    const stopLoop = () => {
      loopActive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    const syncLoop = () => {
      if (intersecting && !document.hidden) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    // Single static repaint (reduced-motion feature changes).
    renderOnceRef.current = () => {
      if (!reducedMotionQuery?.matches) return;
      if (!intersecting || document.hidden || loopActive) return;
      loopActive = true;
      clock.getDelta();
      tick();
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              intersecting = entries.some((entry) => entry.isIntersecting);
              syncLoop();
            },
            { threshold: 0 }
          )
        : null;
    intersectionObserver?.observe(container);
    document.addEventListener('visibilitychange', syncLoop);
    reducedMotionQuery?.addEventListener?.('change', syncLoop);

    startLoop();

    return () => {
      disposed = true;
      loopActive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncLoop);
      reducedMotionQuery?.removeEventListener?.('change', syncLoop);
      renderOnceRef.current = null;
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored
      );
      envTexture.dispose();
      acRig.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      updateDisplayRef.current = null;
    };
  }, []);

  return (
    <AcStageWrapper aria-live="polite">
      <CanvasViewport>
        <AirWaves
          targetPercentX={activeFeature?.targetPercentX ?? 50}
          active={activeFeature !== null}
        />

        {webglUnavailable ? (
          <WebGlFallback>
            <Wind size={24} />
            <span>PD DuoClima Split Inverter · 3D</span>
          </WebGlFallback>
        ) : (
          <WebGlMount
            ref={mountRef}
            role="img"
            aria-label="Ar-condicionado split 3D da PD DuoClima"
          />
        )}
      </CanvasViewport>
    </AcStageWrapper>
  );
}
