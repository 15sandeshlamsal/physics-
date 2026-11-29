import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SelectedParticle } from '../types/chemistry';
import { generateNucleonPositions, NucleonPosition } from '../utils/atom3d';
import { AUFBAU_ORDER, SHELL_LETTERS } from '../utils/chemistry';

export interface ThreeAtomCanvasHandle {
  captureHighResPng: (filename?: string) => Promise<{ width: number; height: number } | null>;
}

interface ThreeAtomCanvasProps {
  protons: number;
  neutrons: number;
  electrons: number;
  customShells?: number[];
  mode: 'bohr' | 'quantum' | 'hybrid';
  speed: number;
  shellSpacing: number; // 1.0 to 2.5
  showTrails: boolean;
  showLabels: boolean;
  showNucleusDetails: boolean;
  selectedParticle: SelectedParticle | null;
  onSelectParticle: (particle: SelectedParticle | null) => void;
  cameraPreset: 'perspective' | 'top' | 'nucleus' | 'valence' | null;
  onCameraPresetApplied: () => void;
}

interface ElectronOrbitalData {
  id: string;
  index: number;
  shellIndex: number; // 0-based (0 = n=1)
  n: number;
  l: number; // 0=s, 1=p, 2=d, 3=f
  ml: number;
  ms: number; // +0.5 or -0.5
  subshellLabel: string;
  radius: number;
  inclination: number; // Angle around X
  rotationY: number; // Angle around Y
  speedFactor: number;
  currentAngle: number;
  mesh?: THREE.Mesh;
  glowMesh?: THREE.Mesh;
}

export const ThreeAtomCanvas = forwardRef<ThreeAtomCanvasHandle, ThreeAtomCanvasProps>(({
  protons,
  neutrons,
  electrons,
  customShells,
  mode,
  speed,
  shellSpacing,
  showTrails,
  showLabels,
  showNucleusDetails,
  selectedParticle,
  onSelectParticle,
  cameraPreset,
  onCameraPresetApplied,
}, ref) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useImperativeHandle(ref, () => ({
    captureHighResPng: async (filename = 'atomcraft-3d-atom.png') => {
      const renderer = rendererRef.current;
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      const container = mountRef.current;
      if (!renderer || !scene || !camera || !container) return null;

      const width = container.clientWidth || 1280;
      const height = container.clientHeight || 720;
      const prevPixelRatio = renderer.getPixelRatio();
      const prevSize = renderer.getSize(new THREE.Vector2());

      const gl = renderer.getContext();
      const maxRenderBuffer = Number(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)) || 4096;
      const targetMaxDim = Math.min(3840, maxRenderBuffer);
      const scale = Math.min(
        3,
        Math.max(2, targetMaxDim / Math.max(width, height, 1))
      );
      const clampedScale = Math.min(
        scale,
        maxRenderBuffer / Math.max(width, 1),
        maxRenderBuffer / Math.max(height, 1)
      );

      // Temporarily scale up the WebGL buffer to high resolution without altering CSS size
      renderer.setPixelRatio(clampedScale);
      renderer.setSize(width, height, false);
      controls?.update();
      renderer.render(scene, camera);

      const exportWidth = renderer.domElement.width;
      const exportHeight = renderer.domElement.height;

      // Synchronously copy the high-res WebGL frame to an offscreen 2D canvas
      const offscreen = document.createElement('canvas');
      offscreen.width = exportWidth;
      offscreen.height = exportHeight;
      const ctx = offscreen.getContext('2d');
      if (ctx) {
        ctx.drawImage(renderer.domElement, 0, 0);
      }

      // Immediately restore live viewport resolution so there is no visible flicker
      renderer.setPixelRatio(prevPixelRatio);
      renderer.setSize(prevSize.x, prevSize.y, false);
      renderer.render(scene, camera);

      return new Promise<{ width: number; height: number } | null>((resolve) => {
        offscreen.toBlob((blob) => {
          if (!blob) {
            resolve(null);
            return;
          }
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          resolve({ width: exportWidth, height: exportHeight });
        }, 'image/png');
      });
    },
  }), []);

  // Group references
  const atomGroupRef = useRef<THREE.Group>(new THREE.Group());
  const nucleusGroupRef = useRef<THREE.Group>(new THREE.Group());
  const shellsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const electronsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const quantumLobesGroupRef = useRef<THREE.Group>(new THREE.Group());

  // Mutable animated data
  const electronsDataRef = useRef<ElectronOrbitalData[]>([]);
  const nucleonsDataRef = useRef<NucleonPosition[]>([]);
  const interactiveMeshesRef = useRef<THREE.Object3D[]>([]);

  // Speed and spacing refs for animation loop
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const shellSpacingRef = useRef(shellSpacing);
  shellSpacingRef.current = shellSpacing;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Selected particle ref for visuals
  const selectedParticleRef = useRef<SelectedParticle | null>(selectedParticle);
  selectedParticleRef.current = selectedParticle;

  // Camera animation target
  const cameraTargetPos = useRef<THREE.Vector3 | null>(null);
  const cameraTargetLook = useRef<THREE.Vector3 | null>(null);

  // Handle camera presets
  useEffect(() => {
    if (!cameraPreset || !cameraRef.current || !controlsRef.current) return;
    const controls = controlsRef.current;
    
    // Compute max radius based on electron shells
    const maxN = customShells ? customShells.length : Math.max(1, Math.ceil(Math.cbrt(electrons || 1)));
    const extent = Math.max(16, (maxN + 2) * 4.5 * shellSpacing);

    if (cameraPreset === 'perspective') {
      cameraTargetPos.current = new THREE.Vector3(extent * 0.8, extent * 0.65, extent * 0.85);
      cameraTargetLook.current = new THREE.Vector3(0, 0, 0);
    } else if (cameraPreset === 'top') {
      cameraTargetPos.current = new THREE.Vector3(0.01, extent * 1.3, 0);
      cameraTargetLook.current = new THREE.Vector3(0, 0, 0);
    } else if (cameraPreset === 'nucleus') {
      const nRadius = Math.max(4.5, Math.cbrt(protons + neutrons || 1) * 2.8);
      cameraTargetPos.current = new THREE.Vector3(nRadius * 1.5, nRadius * 1.1, nRadius * 1.6);
      cameraTargetLook.current = new THREE.Vector3(0, 0, 0);
    } else if (cameraPreset === 'valence') {
      cameraTargetPos.current = new THREE.Vector3(extent * 0.9, extent * 0.2, extent * 0.5);
      cameraTargetLook.current = new THREE.Vector3(0, 0, 0);
    }

    onCameraPresetApplied();
  }, [cameraPreset, customShells, electrons, onCameraPresetApplied, protons, neutrons, shellSpacing]);

  // Main Three.js Scene Setup (Mount once)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#030712'); // Deep slate-space black

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(24, 20, 28);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 250;
    controls.minDistance = 2.5;

    // Cancel scripted camera transitions when user interacts manually
    controls.addEventListener('start', () => {
      cameraTargetPos.current = null;
      cameraTargetLook.current = null;
    });

    // Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Studio 3-Point Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(30, 45, 25);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.85);
    rimLight.position.set(-25, -20, -30);
    scene.add(rimLight);

    // Root Group
    const atomGroup = atomGroupRef.current;
    atomGroup.add(nucleusGroupRef.current);
    atomGroup.add(shellsGroupRef.current);
    atomGroup.add(electronsGroupRef.current);
    atomGroup.add(quantumLobesGroupRef.current);
    scene.add(atomGroup);

    // Subtle space grid/contact plane at bottom
    const gridHelper = new THREE.GridHelper(80, 40, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -14;
    scene.add(gridHelper);

    // Raycasting for interactive selection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactiveMeshesRef.current, false);

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        const particleData = hit.userData as SelectedParticle;
        if (particleData && particleData.type) {
          onSelectParticle(particleData);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // Resize handling
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation Loop
    let frameId = 0;
    let lastTime = performance.now();

    function tick() {
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const currentSpeed = speedRef.current;

      // Animate Camera preset transition if active
      if (cameraTargetPos.current && cameraTargetLook.current) {
        camera.position.lerp(cameraTargetPos.current, 0.08);
        controls.target.lerp(cameraTargetLook.current, 0.08);
        if (camera.position.distanceTo(cameraTargetPos.current) < 0.1) {
          cameraTargetPos.current = null;
          cameraTargetLook.current = null;
        }
      }

      controls.update();

      // Subtle slow rotation of the atom nucleus or collective field
      nucleusGroupRef.current.rotation.y += delta * 0.25 * currentSpeed;

      // Orbit electrons along their paths
      const electronsData = electronsDataRef.current;
      const currentMode = modeRef.current;
      for (let i = 0; i < electronsData.length; i++) {
        const e = electronsData[i];
        if (e.mesh) {
          e.currentAngle += delta * e.speedFactor * currentSpeed * 2.2;

          // Position along tilted elliptical/circular orbit
          const r = e.radius * shellSpacingRef.current;
          const localX = Math.cos(e.currentAngle) * r;
          const localZ = Math.sin(e.currentAngle) * r;

          // Apply orbital inclination & subshell orientation
          const pos = new THREE.Vector3(localX, 0, localZ);
          pos.applyAxisAngle(new THREE.Vector3(1, 0, 0), e.inclination);
          pos.applyAxisAngle(new THREE.Vector3(0, 1, 0), e.rotationY);

          e.mesh.position.copy(pos);
          if (e.glowMesh) {
            e.glowMesh.position.copy(pos);
          }

          // Spin electron on its own axis (Pauli spin: +0.5 vs -0.5)
          e.mesh.rotation.y += delta * 5 * (e.ms > 0 ? 1 : -1) * currentSpeed;
        }
      }

      // Rotate quantum probability lobes gently
      if (currentMode === 'quantum' || currentMode === 'hybrid') {
        quantumLobesGroupRef.current.rotation.y += delta * 0.15 * currentSpeed;
      }

      renderer.render(scene, camera);

      frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update Nucleus Meshes when protons or neutrons change
  useEffect(() => {
    const group = nucleusGroupRef.current;
    // Clear old children
    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      group.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }

    interactiveMeshesRef.current = interactiveMeshesRef.current.filter(
      (m) => m.userData?.type === 'electron'
    );

    const nucleons = generateNucleonPositions(protons, neutrons);
    nucleonsDataRef.current = nucleons;

    if (nucleons.length === 0) return;

    // Materials
    const protonMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xef4444, // Radiant Red
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.3,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
    });

    const neutronMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7, // Vibrant Sky-Blue
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.5,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });

    const sphereGeom = new THREE.SphereGeometry(0.5, 20, 16);

    // If total count is very large (> 120), group or instantiate for performance
    const newInteractiveMeshes: THREE.Object3D[] = [];

    nucleons.forEach((n) => {
      const mesh = new THREE.Mesh(
        sphereGeom,
        n.type === 'proton' ? protonMaterial : neutronMaterial
      );
      mesh.position.copy(n.position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      mesh.userData = {
        type: n.type,
        id: n.id,
        details:
          n.type === 'proton'
            ? 'Proton: Positive charge (+1e), 2 Up quarks + 1 Down quark (uud), Rest mass: 938.27 MeV/c²'
            : 'Neutron: Neutral charge (0e), 1 Up quark + 2 Down quarks (udd), Rest mass: 939.57 MeV/c²',
      } as SelectedParticle;

      group.add(mesh);
      newInteractiveMeshes.push(mesh);
    });

    // Outer subtle meson cloud / binding energy aura
    const nRadius = Math.max(1.8, Math.cbrt(protons + neutrons) * 1.1);
    const auraGeom = new THREE.SphereGeometry(nRadius, 24, 18);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08,
      wireframe: true,
    });
    const auraMesh = new THREE.Mesh(auraGeom, auraMat);
    group.add(auraMesh);

    // Add back into interactive pool
    interactiveMeshesRef.current = [
      ...interactiveMeshesRef.current,
      ...newInteractiveMeshes,
    ];
  }, [protons, neutrons]);

  // Update Electron Shells, Subshells, Quantum Lobes, and Electrons
  useEffect(() => {
    const shellsGroup = shellsGroupRef.current;
    const electronsGroup = electronsGroupRef.current;
    const quantumLobesGroup = quantumLobesGroupRef.current;

    // Helper to clean groups
    const cleanGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const obj = grp.children[0] as any;
        grp.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m: any) => m.dispose());
          else obj.material.dispose();
        }
      }
    };

    cleanGroup(shellsGroup);
    cleanGroup(electronsGroup);
    cleanGroup(quantumLobesGroup);

    // Remove old electrons from raycast list
    interactiveMeshesRef.current = interactiveMeshesRef.current.filter(
      (m) => m.userData?.type !== 'electron'
    );

    // Determine electron distribution across shells and subshells
    // Aufbau population
    const electronEntries: ElectronOrbitalData[] = [];
    let remainingElectrons = electrons;

    // Custom shells override check
    if (customShells && customShells.length > 0) {
      let eIdx = 0;
      customShells.forEach((shellCount, sIndex) => {
        const n = sIndex + 1;
        const baseRadius = 3.8 + n * 3.2;
        for (let i = 0; i < shellCount; i++) {
          const l = Math.min(3, Math.floor(i / 2));
          const subshellLetters = ['s', 'p', 'd', 'f'];
          const subshell = subshellLetters[l] || 's';
          electronEntries.push({
            id: `custom-e-${eIdx}`,
            index: eIdx,
            shellIndex: sIndex,
            n,
            l,
            ml: (i % (2 * l + 1)) - l,
            ms: i % 2 === 0 ? 0.5 : -0.5,
            subshellLabel: `${n}${subshell}`,
            radius: baseRadius,
            inclination: ((i * 35) % 180) * (Math.PI / 180),
            rotationY: ((i * 47) % 360) * (Math.PI / 180),
            speedFactor: 1.0 / Math.sqrt(n),
            currentAngle: (i / Math.max(1, shellCount)) * Math.PI * 2,
          });
          eIdx++;
        }
      });
    } else {
      // Standard Aufbau filling
      let eIdx = 0;
      for (const def of AUFBAU_ORDER) {
        if (remainingElectrons <= 0) break;
        const count = Math.min(remainingElectrons, def.capacity);
        remainingElectrons -= count;

        const baseRadius = 3.8 + def.n * 3.2;

        // Assign quantum numbers & orientations for each electron
        for (let i = 0; i < count; i++) {
          const ml = (i % (2 * def.l + 1)) - def.l;
          const ms = i < (2 * def.l + 1) ? 0.5 : -0.5;

          // Different subshells have distinctive orbital inclinations
          // s: equatorial (0 deg)
          // p: 3 orthogonal planes (0, 60, 120 or 90)
          // d: angled multi-axes
          let inc = 0;
          let rotY = 0;
          if (def.l === 0) {
            inc = 0.05;
            rotY = 0;
          } else if (def.l === 1) {
            const pIndex = Math.abs(ml);
            inc = pIndex === 0 ? 0 : pIndex === 1 ? Math.PI / 3 : (2 * Math.PI) / 3;
            rotY = ml * (Math.PI / 3);
          } else if (def.l === 2) {
            inc = (Math.PI / 4) + (ml * Math.PI) / 6;
            rotY = (ml * Math.PI) / 2.5;
          } else {
            inc = (Math.PI / 6) + (ml * Math.PI) / 7;
            rotY = (ml * Math.PI) / 4;
          }

          electronEntries.push({
            id: `aufbau-e-${eIdx}`,
            index: eIdx,
            shellIndex: def.n - 1,
            n: def.n,
            l: def.l,
            ml,
            ms,
            subshellLabel: def.label,
            radius: baseRadius,
            inclination: inc,
            rotationY: rotY,
            speedFactor: 1.2 / Math.sqrt(def.n),
            currentAngle: (i / Math.max(1, count)) * Math.PI * 2 + (def.l * 0.8),
          });
          eIdx++;
        }
      }
    }

    // 1. Build Shell Orbit Tracks (Rings)
    // Find active shells
    const activeShellIndices = new Set<number>();
    electronEntries.forEach((e) => activeShellIndices.add(e.shellIndex));
    // If no electrons, at least show shell 1
    if (activeShellIndices.size === 0) activeShellIndices.add(0);

    const sortedShells = Array.from(activeShellIndices).sort((a, b) => a - b);
    const ringColors = [
      0x38bdf8, // n=1 K: sky blue
      0x818cf8, // n=2 L: indigo
      0xa855f7, // n=3 M: purple
      0xec4899, // n=4 N: pink
      0xf43f5e, // n=5 O: rose
      0xf97316, // n=6 P: orange
      0xeab308, // n=7 Q: amber
    ];

    sortedShells.forEach((sIdx) => {
      const n = sIdx + 1;
      const radius = (3.8 + n * 3.2) * shellSpacing;
      const color = ringColors[sIdx % ringColors.length];

      // Primary equatorial Bohr ring
      const ringGeom = new THREE.TorusGeometry(radius, 0.04, 8, 80);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: mode === 'quantum' ? 0.15 : 0.45,
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      shellsGroup.add(ringMesh);

      // In hybrid or bohr mode with subshells, also add angled dashed guides for p and d subshells
      if (mode !== 'quantum') {
        const subRingGeom = new THREE.TorusGeometry(radius, 0.025, 6, 64);
        const subRingMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.22,
        });
        const subRing1 = new THREE.Mesh(subRingGeom, subRingMat);
        subRing1.rotation.x = Math.PI / 2 + 0.6;
        subRing1.rotation.y = 0.5;
        shellsGroup.add(subRing1);

        const subRing2 = new THREE.Mesh(subRingGeom, subRingMat);
        subRing2.rotation.x = Math.PI / 2 - 0.6;
        subRing2.rotation.y = -0.5;
        shellsGroup.add(subRing2);
      }
    });

    // 2. Build 3D Quantum Probability Lobes if in 'quantum' or 'hybrid' mode
    if (mode === 'quantum' || mode === 'hybrid') {
      // Find occupied subshells
      const occupiedSubshells = new Set<string>();
      electronEntries.forEach((e) => occupiedSubshells.add(e.subshellLabel));

      // Color maps for orbital types: s=amber/gold, p=cyan/blue, d=emerald, f=magenta
      const lobeMatPositive = new THREE.MeshPhysicalMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: mode === 'quantum' ? 0.35 : 0.2,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const lobeMatNegative = new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: mode === 'quantum' ? 0.35 : 0.2,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      occupiedSubshells.forEach((subLabel) => {
        const n = parseInt(subLabel[0], 10) || 1;
        const type = subLabel[1] || 's';
        const rScale = (2.2 + n * 1.5) * shellSpacing * 0.45;

        if (type === 's') {
          // Spherical s-orbital
          const sGeom = new THREE.SphereGeometry(rScale * 1.8, 24, 18);
          const sMesh = new THREE.Mesh(sGeom, lobeMatPositive);
          quantumLobesGroup.add(sMesh);
        } else if (type === 'p') {
          // 3 orthogonal dumbbell lobes along X, Y, Z
          ['x', 'y', 'z'].forEach((axis) => {
            const pGroup = new THREE.Group();
            const lobeGeom = new THREE.SphereGeometry(rScale * 1.2, 18, 14);
            lobeGeom.scale(0.7, 1.4, 0.7);

            // Positive lobe
            const posLobe = new THREE.Mesh(lobeGeom, lobeMatPositive);
            posLobe.position.y = rScale * 1.35;
            pGroup.add(posLobe);

            // Negative lobe
            const negLobe = new THREE.Mesh(lobeGeom, lobeMatNegative);
            negLobe.position.y = -rScale * 1.35;
            pGroup.add(negLobe);

            // Orient along respective axis
            if (axis === 'x') pGroup.rotation.z = Math.PI / 2;
            if (axis === 'z') pGroup.rotation.x = Math.PI / 2;

            quantumLobesGroup.add(pGroup);
          });
        } else if (type === 'd') {
          // Cloverleaf representation for d-orbital
          const dGroup = new THREE.Group();
          const dLobeGeom = new THREE.SphereGeometry(rScale * 0.95, 16, 12);
          dLobeGeom.scale(0.65, 1.3, 0.65);

          for (let leaf = 0; leaf < 4; leaf++) {
            const leafMesh = new THREE.Mesh(
              dLobeGeom,
              leaf % 2 === 0 ? lobeMatPositive : lobeMatNegative
            );
            const angle = (leaf * Math.PI) / 2;
            leafMesh.position.x = Math.cos(angle) * rScale * 1.25;
            leafMesh.position.y = Math.sin(angle) * rScale * 1.25;
            leafMesh.rotation.z = angle + Math.PI / 2;
            dGroup.add(leafMesh);
          }
          quantumLobesGroup.add(dGroup);
        }
      });
    }

    // 3. Create Electron Spheres & Glow Halo Meshes
    const electronGeom = new THREE.SphereGeometry(0.32, 16, 14);
    const electronMat = new THREE.MeshPhysicalMaterial({
      color: 0x00ffff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.9,
      roughness: 0.1,
      metalness: 0.2,
      clearcoat: 1.0,
    });

    const haloGeom = new THREE.SphereGeometry(0.55, 12, 10);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      wireframe: true,
    });

    const newInteractiveMeshes: THREE.Object3D[] = [];

    electronEntries.forEach((e) => {
      const eMesh = new THREE.Mesh(electronGeom, electronMat);
      const hMesh = new THREE.Mesh(haloGeom, haloMat);

      e.mesh = eMesh;
      e.glowMesh = hMesh;

      const shellLetter = SHELL_LETTERS[e.shellIndex] || `Shell ${e.n}`;
      eMesh.userData = {
        type: 'electron',
        id: e.id,
        shellIndex: e.shellIndex,
        quantumNumbers: {
          n: e.n,
          l: e.l,
          ml: e.ml,
          ms: e.ms,
        },
        details: `Electron in ${shellLetter} shell (n=${e.n}, subshell ${e.subshellLabel}). Quantum state: n=${e.n}, l=${e.l}, ml=${e.ml}, ms=${e.ms > 0 ? '+1/2' : '-1/2'}`,
      } as SelectedParticle;

      electronsGroup.add(eMesh);
      electronsGroup.add(hMesh);
      newInteractiveMeshes.push(eMesh);
    });

    electronsDataRef.current = electronEntries;
    interactiveMeshesRef.current = [
      ...interactiveMeshesRef.current,
      ...newInteractiveMeshes,
    ];
  }, [electrons, customShells, mode, shellSpacing]);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
      data-testid="three-atom-canvas"
      aria-label="3D Chemistry Atom Model Visualizer"
    />
  );
});

ThreeAtomCanvas.displayName = 'ThreeAtomCanvas';
