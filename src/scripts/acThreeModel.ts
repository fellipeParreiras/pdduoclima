import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface AirConditionerRig {
  root: THREE.Group;
  outerFlapPivot: THREE.Group;
  vanePivots: THREE.Group[];
  fanDrum: THREE.Mesh;
  displayMaterial: THREE.MeshBasicMaterial;
  displayCanvas: HTMLCanvasElement;
  displayTexture: THREE.CanvasTexture;
  updateDisplay: (tempText: string, active: boolean) => void;
  dispose: () => void;
}

function drawDisplayTexture(
  canvas: HTMLCanvasElement,
  tempText: string,
  active: boolean
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dark glass panel background
  ctx.fillStyle = active ? '#071B2E' : '#0D1E2E';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Status bar only when actively blowing. The canvas is 1024x284 so the
  // text stays legible when the plane is minified on a phone; redraws only
  // happen when temperature/state changes, so resolution costs ~nothing.
  ctx.fillStyle = active ? '#38BDF8' : '#475569';
  ctx.fillRect(44, 52, 26, 132);

  // Setpoint temperature dominates the panel
  ctx.fillStyle = active ? '#BAE6FD' : '#CBD5E1';
  ctx.font = '700 140px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(tempText, canvas.width - 44, canvas.height * 0.54);

  // Brand + status, simplified and large enough to read
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PD DuoClima', 102, canvas.height * 0.34);

  ctx.fillStyle = active ? '#38BDF8' : '#94A3B8';
  ctx.font = '600 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(active ? 'COOL' : 'STANDBY', 102, canvas.height * 0.7);
}

export function createAirConditionerModel(
  maxAnisotropy: number,
  lowPower = false
): AirConditionerRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const root = new THREE.Group();

  // Materials with varied roughness & metalness across adjacent parts
  // Clearcoat physical materials run a second specular lobe per fragment;
  // on phones standard materials look the same at this size for far less.
  const bodyMaterial = lowPower
    ? new THREE.MeshStandardMaterial({
        color: 0xf7fafd,
        roughness: 0.28,
        metalness: 0.04,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xf7fafd,
        roughness: 0.28,
        metalness: 0.04,
        clearcoat: 0.48,
        clearcoatRoughness: 0.16,
      });

  const fasciaMaterial = lowPower
    ? new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.18,
        metalness: 0.06,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.18,
        metalness: 0.06,
        clearcoat: 0.68,
        clearcoatRoughness: 0.12,
      });

  const brushedMetalMaterial = new THREE.MeshStandardMaterial({
    color: 0xb8c7d9,
    roughness: 0.34,
    metalness: 0.82,
  });

  const darkCavityMaterial = new THREE.MeshStandardMaterial({
    color: 0x0b1622,
    roughness: 0.8,
    metalness: 0.18,
  });

  const accentTrimMaterial = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.24,
    metalness: 0.72,
  });

  const bladeMaterial = new THREE.MeshStandardMaterial({
    color: 0xe2eaf2,
    roughness: 0.32,
    metalness: 0.35,
  });

  const innerVaneMaterial = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.36,
    metalness: 0.45,
  });

  disposables.push(
    bodyMaterial,
    fasciaMaterial,
    brushedMetalMaterial,
    darkCavityMaterial,
    accentTrimMaterial,
    bladeMaterial,
    innerVaneMaterial
  );

  // 1. Primary sculpted body silhouette (ExtrudeGeometry cross-section extruded along X)
  const width = 4.6;
  const sideShape = new THREE.Shape();
  // Cross-section in YZ plane (will rotate so extrusion runs along X)
  sideShape.moveTo(-0.52, -0.56); // bottom-back
  sideShape.lineTo(0.32, -0.56); // bottom-front behind vent
  sideShape.quadraticCurveTo(0.56, -0.44, 0.58, -0.14); // lower front curve
  sideShape.lineTo(0.54, 0.48); // upper front slope
  sideShape.quadraticCurveTo(0.48, 0.62, 0.24, 0.62); // top front radius
  sideShape.lineTo(-0.52, 0.62); // top back
  sideShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(sideShape, {
    steps: 1,
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 6,
    curveSegments: 24,
  });
  bodyGeo.center();
  bodyGeo.rotateY(Math.PI / 2);
  disposables.push(bodyGeo);

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterial);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // 2. Front stepped fascia plate
  const fasciaGeo = new RoundedBoxGeometry(width - 0.14, 0.72, 0.09, 3, 0.04);
  disposables.push(fasciaGeo);
  const fasciaMesh = new THREE.Mesh(fasciaGeo, fasciaMaterial);
  fasciaMesh.position.set(0, 0.14, 0.56);
  fasciaMesh.rotation.x = -0.06;
  fasciaMesh.castShadow = true;
  fasciaMesh.receiveShadow = true;
  root.add(fasciaMesh);

  // 3. Brushed aluminum side end-caps + rear mounting plate
  const capGeo = new RoundedBoxGeometry(0.08, 1.14, 1.06, 3, 0.035);
  disposables.push(capGeo);
  const leftCap = new THREE.Mesh(capGeo, brushedMetalMaterial);
  leftCap.position.set(-width / 2 - 0.01, 0.03, 0.01);
  leftCap.castShadow = true;
  root.add(leftCap);

  const rightCap = new THREE.Mesh(capGeo, brushedMetalMaterial);
  rightCap.position.set(width / 2 + 0.01, 0.03, 0.01);
  rightCap.castShadow = true;
  root.add(rightCap);

  const backPlateGeo = new THREE.BoxGeometry(width - 0.25, 0.96, 0.08);
  disposables.push(backPlateGeo);
  const backPlate = new THREE.Mesh(backPlateGeo, brushedMetalMaterial);
  backPlate.position.set(0, 0.04, -0.57);
  root.add(backPlate);

  // 4. Anodized blue trim band
  const trimGeo = new THREE.BoxGeometry(width - 0.12, 0.045, 0.04);
  disposables.push(trimGeo);
  const trimMesh = new THREE.Mesh(trimGeo, accentTrimMaterial);
  trimMesh.position.set(0, -0.22, 0.59);
  root.add(trimMesh);

  // 5. Procedural LED Display Panel
  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = 1024;
  displayCanvas.height = 236;
  drawDisplayTexture(displayCanvas, '22.0°C', false);

  const displayTexture = new THREE.CanvasTexture(displayCanvas);
  displayTexture.colorSpace = THREE.SRGBColorSpace;
  displayTexture.magFilter = THREE.LinearFilter;
  displayTexture.minFilter = THREE.LinearMipmapLinearFilter;
  displayTexture.generateMipmaps = true;
  displayTexture.anisotropy = Math.min(maxAnisotropy, 8);
  disposables.push(displayTexture);

  // Unlit: a lit standard material + ACES tone mapping washed the small
  // text out. Basic material shows the texture exactly as drawn.
  const displayMaterial = new THREE.MeshBasicMaterial({
    map: displayTexture,
    toneMapped: false,
  });
  disposables.push(displayMaterial);

  // Display plane sized for legibility, not realism: at 1.12 wide it was
  // ~70x19 CSS px on a phone (temp glyphs ~7px). 2.34 wide lands at
  // ~143x33 CSS px with ~15px temperature glyphs.
  const bezelGeo = new RoundedBoxGeometry(2.46, 0.62, 0.05, 3, 0.05);
  disposables.push(bezelGeo);
  const bezelMesh = new THREE.Mesh(bezelGeo, darkCavityMaterial);
  bezelMesh.position.set(-0.92, 0.15, 0.6);
  bezelMesh.rotation.x = -0.06;
  root.add(bezelMesh);

  const displayGeo = new THREE.PlaneGeometry(2.34, 0.54);
  disposables.push(displayGeo);
  const displayMesh = new THREE.Mesh(displayGeo, displayMaterial);
  displayMesh.position.set(-0.92, 0.15, 0.632);
  displayMesh.rotation.x = -0.06;
  root.add(displayMesh);

  // Fascia vent slots on the right, balancing the larger display
  const slotGeo = new THREE.BoxGeometry(1.15, 0.028, 0.02);
  disposables.push(slotGeo);
  for (let i = 0; i < 4; i++) {
    const slot = new THREE.Mesh(slotGeo, darkCavityMaterial);
    slot.position.set(1.42, 0.33 - i * 0.13, 0.612);
    slot.rotation.x = -0.06;
    root.add(slot);
  }

  // 6. Top Intake Grille Slats (InstancedMesh)
  const slatCount = 16;
  const slatGeo = new THREE.BoxGeometry(0.18, 0.025, 0.42);
  disposables.push(slatGeo);
  const slatInstanced = new THREE.InstancedMesh(
    slatGeo,
    darkCavityMaterial,
    slatCount
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < slatCount; i++) {
    const t = i / (slatCount - 1) - 0.5;
    dummy.position.set(t * (width - 0.65), 0.635, -0.1);
    dummy.updateMatrix();
    slatInstanced.setMatrixAt(i, dummy.matrix);
  }
  slatInstanced.instanceMatrix.needsUpdate = true;
  slatInstanced.computeBoundingSphere();
  root.add(slatInstanced);

  // 7. Recessed lower discharge plenum + cross-flow impeller cylinder
  const plenumGeo = new THREE.BoxGeometry(width - 0.38, 0.26, 0.42);
  disposables.push(plenumGeo);
  const plenumMesh = new THREE.Mesh(plenumGeo, darkCavityMaterial);
  plenumMesh.position.set(0, -0.44, 0.28);
  root.add(plenumMesh);

  const fanGeo = new THREE.CylinderGeometry(0.095, 0.095, width - 0.55, 32, 1);
  fanGeo.rotateZ(Math.PI / 2);
  disposables.push(fanGeo);
  const fanDrum = new THREE.Mesh(fanGeo, brushedMetalMaterial);
  fanDrum.position.set(0, -0.39, 0.26);
  root.add(fanDrum);

  // 8. Articulated Primary Horizontal Deflector Flap
  const outerFlapPivot = new THREE.Group();
  outerFlapPivot.position.set(0, -0.5, 0.48);
  root.add(outerFlapPivot);

  const outerFlapGeo = new RoundedBoxGeometry(width - 0.42, 0.045, 0.24, 2, 0.02);
  disposables.push(outerFlapGeo);
  const outerFlapMesh = new THREE.Mesh(outerFlapGeo, bladeMaterial);
  outerFlapMesh.position.set(0, 0, -0.09);
  outerFlapMesh.castShadow = true;
  outerFlapPivot.add(outerFlapMesh);

  // 9. Six Directional Air-Guide Blades (Vanes) inside the discharge plenum
  const vanePivots: THREE.Group[] = [];
  const vaneGeo = new RoundedBoxGeometry(0.055, 0.19, 0.3, 2, 0.02);
  disposables.push(vaneGeo);

  const vaneCount = 6;
  for (let i = 0; i < vaneCount; i++) {
    const t = i / (vaneCount - 1) - 0.5;
    const pivot = new THREE.Group();
    pivot.position.set(t * (width - 0.85), -0.46, 0.34);

    const vaneMesh = new THREE.Mesh(vaneGeo, innerVaneMaterial);
    vaneMesh.position.set(0, -0.03, 0.03);
    pivot.add(vaneMesh);

    root.add(pivot);
    vanePivots.push(pivot);
  }

  // Orient the AC unit in a crisp 3/4 profile facing toward the LEFT side of the screen
  root.rotation.set(0.09, -0.48, 0);

  let lastTempText = '22.0°C';
  let lastActive = false;
  const updateDisplay = (tempText: string, active: boolean) => {
    lastTempText = tempText;
    lastActive = active;
    drawDisplayTexture(displayCanvas, tempText, active);
    displayTexture.needsUpdate = true;
  };

  // First draw may run before webfonts load and fall back to generic
  // monospace/sans; redraw once fonts arrive so glyphs are the real ones.
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      drawDisplayTexture(displayCanvas, lastTempText, lastActive);
      displayTexture.needsUpdate = true;
    }).catch(() => undefined);
  }

  const dispose = () => {
    disposables.forEach((item) => item.dispose());
  };

  return {
    root,
    outerFlapPivot,
    vanePivots,
    fanDrum,
    displayMaterial,
    displayCanvas,
    displayTexture,
    updateDisplay,
    dispose,
  };
}
