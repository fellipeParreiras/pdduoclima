import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Volume2, VolumeX, Wind } from 'lucide-react';
import { acAudioEngine } from '../scripts/acAudio';
import { createAirConditionerModel } from '../scripts/acThreeModel';
import type { ClimateFeature } from '../types/landing';
import {
  AcStageWrapper,
  AudioToggleButton,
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
const _bladeWorldPos = new THREE.Vector3();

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
  const prevHoveredFeatureIdRef = useRef<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const unlockOnce = () => {
      acAudioEngine.unlock();
      acAudioEngine.setBlowingIntensity(isManuallyHoveredRef.current);
    };

    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      acAudioEngine.dispose();
    };
  }, []);

  useEffect(() => {
    activeFeatureRef.current = activeFeature;
    isManuallyHoveredRef.current = isManuallyHovered;

    if (updateDisplayRef.current) {
      updateDisplayRef.current(
        activeFeature ? '19.5°C' : '22.0°C',
        activeFeature !== null
      );
    }

    if (isManuallyHovered && activeFeature) {
      acAudioEngine.unlock();
      if (prevHoveredFeatureIdRef.current !== activeFeature.id) {
        acAudioEngine.playLouverShift();
      }
      prevHoveredFeatureIdRef.current = activeFeature.id;
    } else {
      prevHoveredFeatureIdRef.current = null;
    }

    acAudioEngine.setBlowingIntensity(isManuallyHovered);
  }, [activeFeature, isManuallyHovered]);

  const handleToggleAudio = () => {
    acAudioEngine.unlock();
    const nextMuted = !muted;
    acAudioEngine.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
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
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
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
        mobileAcScale = aspect < 1.1 ? 0.68 : 0.78;
        const acFrontHalfWidth = 2.52 * mobileAcScale;
        const acFrontZ = 0.68 * mobileAcScale;
        const minDistForWidth = acFrontHalfWidth / (0.86 * aspect * tanHalfFov);
        const minDistForHeight = (2.15 * mobileAcScale) / (0.88 * tanHalfFov);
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
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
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
    const acRig = createAirConditionerModel(maxAniso);
    acRig.root.scale.setScalar(0.98);
    acRig.root.position.set(0, 0.24, 0);
    scene.add(acRig.root);
    updateDisplayRef.current = acRig.updateDisplay;

    if (activeFeatureRef.current) {
      acRig.updateDisplay('19.5°C', true);
    }

    const particleCount = 130;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleProgress = new Float32Array(particleCount);
    const particleSeeds = new Float32Array(particleCount * 2);

    for (let i = 0; i < particleCount; i++) {
      particleProgress[i] = Math.random();
      particleSeeds[i * 2] = (Math.random() - 0.5) * 2.8;
      particleSeeds[i * 2 + 1] = (Math.random() - 0.5) * 0.42;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    );

    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.065,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const airflowPoints = new THREE.Points(particleGeo, particleMat);
    airflowPoints.frustumCulled = false;
    scene.add(airflowPoints);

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

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 140);
      updateCameraFraming(w, h);
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    let currentFlapPitch = 0.25;
    let currentAirOpacity = 0;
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
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const feature = activeFeatureRef.current;

      const baseAcY = isMobileLayout
        ? Math.max(
            mobileVisibleHalfHeight * 0.42,
            mobileVisibleHalfHeight - 0.68 * mobileAcScale - 0.12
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

      const particleTargetY = isMobileLayout
        ? -mobileVisibleHalfHeight * 0.98
        : -1.45;
      const particleTargetZ = isMobileLayout ? 1.15 : 0.75;

      _targetWorld.set(currentTargetX, particleTargetY + 0.1, particleTargetZ + 0.2);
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

      const targetOpacity = feature ? 0.78 : 0;
      currentAirOpacity = THREE.MathUtils.damp(
        currentAirOpacity,
        targetOpacity,
        8,
        delta
      );
      particleMat.opacity = currentAirOpacity;

      if (currentAirOpacity > 0.01) {
        const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let p = particleProgress[i] + delta * 1.4;
          if (p > 1) p -= 1;
          particleProgress[i] = p;

          const localOriginX = particleSeeds[i * 2];
          _bladeWorldPos.set(localOriginX * 0.55, -0.45, 0.42);
          _bladeWorldPos.applyMatrix4(acRig.root.matrixWorld);

          const startX = _bladeWorldPos.x;
          const startY = _bladeWorldPos.y;
          const startZ = _bladeWorldPos.z;

          const endX = currentTargetX + particleSeeds[i * 2 + 1] * 1.05;
          const endY = particleTargetY;
          const endZ = particleTargetZ;

          const swirl = Math.sin(p * Math.PI * 2 + i) * 0.05 * p;
          posAttr.setXYZ(
            i,
            THREE.MathUtils.lerp(startX, endX, p) + swirl,
            THREE.MathUtils.lerp(startY, endY, p),
            THREE.MathUtils.lerp(startZ, endZ, p)
          );
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored
      );
      particleGeo.dispose();
      particleMat.dispose();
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
        <AudioToggleButton
          type="button"
          onClick={handleToggleAudio}
          aria-label={muted ? 'Ativar som do ar-condicionado' : 'Silenciar som do ar-condicionado'}
          title={muted ? 'Ativar som ambiente' : 'Silenciar som ambiente'}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </AudioToggleButton>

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
