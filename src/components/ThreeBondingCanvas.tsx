import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MoleculePreset, BondPrediction } from '../utils/bonding';
import { getElement } from '../utils/chemistry';

interface ThreeBondingCanvasProps {
  preset: MoleculePreset | null;
  customBond: BondPrediction | null;
  bondDistanceScale: number; // 0.6 to 1.8
  speed: number;
  showElectronCloud: boolean;
  showCharges: boolean;
  transferProgress: number; // 0 to 1 for ionic animation
}

export const ThreeBondingCanvas: React.FC<ThreeBondingCanvasProps> = ({
  preset,
  customBond,
  bondDistanceScale,
  speed,
  showElectronCloud,
  showCharges,
  transferProgress,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Group references
  const rootGroupRef = useRef<THREE.Group>(new THREE.Group());
  const atomsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const bondsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const sharedElectronsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const transferElectronMeshRef = useRef<THREE.Mesh | null>(null);

  const speedRef = useRef(speed);
  speedRef.current = speed;
  const bondDistanceScaleRef = useRef(bondDistanceScale);
  bondDistanceScaleRef.current = bondDistanceScale;
  const presetRef = useRef(preset);
  presetRef.current = preset;
  const customBondRef = useRef(customBond);
  customBondRef.current = customBond;

  // Shared electrons animation data
  const sharedElectronsDataRef = useRef<{
    mesh: THREE.Mesh;
    atom1Pos: THREE.Vector3;
    atom2Pos: THREE.Vector3;
    phase: number;
    speed: number;
  }[]>([]);

  // Initialize Three.js scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#030712');

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 14, 28);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 150;
    controls.minDistance = 5;

    // Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.7);
    scene.add(hemiLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight1.position.set(20, 30, 20);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00e5ff, 0.8);
    dirLight2.position.set(-20, -10, -20);
    scene.add(dirLight2);

    // Root Group
    const root = rootGroupRef.current;
    root.add(atomsGroupRef.current);
    root.add(bondsGroupRef.current);
    root.add(sharedElectronsGroupRef.current);
    scene.add(root);

    // Grid plane
    const grid = new THREE.GridHelper(60, 30, 0x1e293b, 0x0f172a);
    grid.position.y = -8;
    scene.add(grid);

    // Resize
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

      controls.update();

      // Rotate entire molecule slowly
      root.rotation.y += delta * 0.15 * currentSpeed;

      // Animate shared covalent electrons in lemniscate (figure-8) or orbital loop between bonded atoms
      const sharedE = sharedElectronsDataRef.current;
      for (let i = 0; i < sharedE.length; i++) {
        const item = sharedE[i];
        item.phase += delta * item.speed * currentSpeed * 3.0;

        // Midpoint and axis
        const mid = new THREE.Vector3().addVectors(item.atom1Pos, item.atom2Pos).multiplyScalar(0.5);
        const axis = new THREE.Vector3().subVectors(item.atom2Pos, item.atom1Pos);
        const len = axis.length();
        axis.normalize();

        // Figure-8 orbital trajectory
        const t = item.phase;
        const xOffset = Math.sin(t) * (len * 0.38);
        const yOffset = Math.sin(t * 2) * 1.2;
        const zOffset = Math.cos(t) * 1.5;

        // Construct local coordinate frame
        const up = new THREE.Vector3(0, 1, 0);
        const normal = new THREE.Vector3().crossVectors(axis, up).normalize();
        const binormal = new THREE.Vector3().crossVectors(axis, normal).normalize();

        const pos = mid.clone()
          .add(axis.clone().multiplyScalar(xOffset))
          .add(binormal.clone().multiplyScalar(yOffset))
          .add(normal.clone().multiplyScalar(zOffset));

        item.mesh.position.copy(pos);
      }

      // Animate transferring electron in ionic bonds
      if (transferElectronMeshRef.current && (customBondRef.current?.mechanism === 'transfer' || presetRef.current?.type === 'ionic')) {
        const p = (now * 0.001 * currentSpeed * 0.7) % 1;
        const startX = -5.5 * bondDistanceScaleRef.current;
        const endX = 5.5 * bondDistanceScaleRef.current;
        const curX = startX + (endX - startX) * p;
        const curY = Math.sin(p * Math.PI) * 3.5;
        transferElectronMeshRef.current.position.set(curX, curY, 0);
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild 3D visual scene whenever preset, customBond, or bondDistanceScale changes
  useEffect(() => {
    const atomsGroup = atomsGroupRef.current;
    const bondsGroup = bondsGroupRef.current;
    const sharedGroup = sharedElectronsGroupRef.current;

    const clearGroup = (g: THREE.Group) => {
      while (g.children.length > 0) {
        const obj = g.children[0] as any;
        g.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m: any) => m.dispose());
          else obj.material.dispose();
        }
      }
    };

    clearGroup(atomsGroup);
    clearGroup(bondsGroup);
    clearGroup(sharedGroup);
    sharedElectronsDataRef.current = [];
    transferElectronMeshRef.current = null;

    // Helper for atom sphere colors based on chemistry CPK / category
    const getAtomColor = (atomicNumber: number): number => {
      if (atomicNumber === 1) return 0xffffff; // Hydrogen: White
      if (atomicNumber === 6) return 0x334155; // Carbon: Slate-Black
      if (atomicNumber === 7) return 0x3b82f6; // Nitrogen: Blue
      if (atomicNumber === 8) return 0xef4444; // Oxygen: Red
      if (atomicNumber === 9) return 0x22c55e; // Fluorine: Green
      if (atomicNumber === 11) return 0xa855f7; // Sodium: Purple
      if (atomicNumber === 12) return 0x14b8a6; // Magnesium: Teal
      if (atomicNumber === 17) return 0x10b981; // Chlorine: Green-cyan
      return 0x38bdf8;
    };

    const getAtomRadius = (atomicNumber: number): number => {
      if (atomicNumber === 1) return 1.1;
      if (atomicNumber <= 10) return 1.6;
      if (atomicNumber <= 18) return 2.1;
      return 2.5;
    };

    // Scenario A: Preset Molecule (H2O, CH4, CO2, NaCl, etc.)
    if (preset) {
      const atomPositions: THREE.Vector3[] = [];

      preset.atoms.forEach((atom, idx) => {
        const pos = new THREE.Vector3(
          atom.position[0] * bondDistanceScale,
          atom.position[1] * bondDistanceScale,
          atom.position[2] * bondDistanceScale
        );
        atomPositions.push(pos);

        const r = getAtomRadius(atom.atomicNumber);
        const col = getAtomColor(atom.atomicNumber);

        // Core Nucleus & Electron Cloud
        const atomMesh = new THREE.Mesh(
          new THREE.SphereGeometry(r, 28, 22),
          new THREE.MeshPhysicalMaterial({
            color: col,
            roughness: 0.25,
            metalness: 0.3,
            clearcoat: 0.8,
            emissive: col,
            emissiveIntensity: 0.15,
          })
        );
        atomMesh.position.copy(pos);
        atomsGroup.add(atomMesh);

        // Outer valence shell / cloud halo
        if (showElectronCloud) {
          const halo = new THREE.Mesh(
            new THREE.SphereGeometry(r * 1.5, 20, 16),
            new THREE.MeshBasicMaterial({
              color: col,
              transparent: true,
              opacity: 0.12,
              wireframe: true,
            })
          );
          halo.position.copy(pos);
          atomsGroup.add(halo);
        }

        // Charge aura if ionic
        if (atom.charge && showCharges) {
          const auraCol = atom.charge > 0 ? 0xf59e0b : 0x00e5ff;
          const aura = new THREE.Mesh(
            new THREE.SphereGeometry(r * 1.9, 20, 16),
            new THREE.MeshBasicMaterial({
              color: auraCol,
              transparent: true,
              opacity: 0.18,
            })
          );
          aura.position.copy(pos);
          atomsGroup.add(aura);
        }
      });

      // Build Chemical Bonds (Covalent tubes or Ionic attraction lines)
      preset.bonds.forEach((bond) => {
        const p1 = atomPositions[bond.atom1Index];
        const p2 = atomPositions[bond.atom2Index];
        if (!p1 || !p2) return;

        const dir = new THREE.Vector3().subVectors(p2, p1);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

        if (bond.type === 'ionic') {
          // Ionic Bond: Electrostatic attraction cylinder with dashed/translucent glowing field
          const bondGeom = new THREE.CylinderGeometry(0.3, 0.3, len, 16);
          const bondMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            emissive: 0x00e5ff,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.6,
            roughness: 0.2,
          });
          const cylinder = new THREE.Mesh(bondGeom, bondMat);
          cylinder.position.copy(mid);
          cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
          bondsGroup.add(cylinder);

          // Ionic electron transfer particle
          const transferE = new THREE.Mesh(
            new THREE.SphereGeometry(0.4, 16, 12),
            new THREE.MeshBasicMaterial({ color: 0x00ffff })
          );
          transferE.position.copy(mid);
          sharedGroup.add(transferE);
          transferElectronMeshRef.current = transferE;
        } else {
          // Covalent Bond: Single, Double, or Triple bond cylinders
          const bondColor = bond.type === 'polar-covalent' ? 0x818cf8 : 0x06b6d4;
          const bondMat = new THREE.MeshPhysicalMaterial({
            color: bondColor,
            roughness: 0.2,
            metalness: 0.4,
            clearcoat: 0.9,
          });

          // Compute perpendicular offset for multi-bonds (double, triple)
          const up = new THREE.Vector3(0, 1, 0);
          const perp = new THREE.Vector3().crossVectors(dir.clone().normalize(), up).normalize();

          const offsets =
            bond.order === 1
              ? [0]
              : bond.order === 2
              ? [-0.45, 0.45]
              : [-0.65, 0, 0.65];

          offsets.forEach((off) => {
            const cylinder = new THREE.Mesh(
              new THREE.CylinderGeometry(0.24, 0.24, len * 0.92, 16),
              bondMat
            );
            const tubePos = mid.clone().add(perp.clone().multiplyScalar(off));
            cylinder.position.copy(tubePos);
            cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
            bondsGroup.add(cylinder);
          });

          // Shared Bonding Electron Pairs orbiting in the molecular orbital region
          const numShared = bond.sharedElectrons || 2;
          for (let i = 0; i < numShared; i++) {
            const eSphere = new THREE.Mesh(
              new THREE.SphereGeometry(0.32, 16, 12),
              new THREE.MeshBasicMaterial({ color: 0x00ffff })
            );
            sharedGroup.add(eSphere);
            sharedElectronsDataRef.current.push({
              mesh: eSphere,
              atom1Pos: p1,
              atom2Pos: p2,
              phase: (i * Math.PI) / (numShared / 2),
              speed: 1.0 + i * 0.2,
            });
          }
        }
      });
    }

    // Scenario B: Custom 2-Atom Pairing (Atom A + Atom B)
    if (customBond && !preset) {
      const atomA = customBond.atomA;
      const atomB = customBond.atomB;

      const dist = 9 * bondDistanceScale;
      const p1 = new THREE.Vector3(-dist / 2, 0, 0);
      const p2 = new THREE.Vector3(dist / 2, 0, 0);

      const rA = getAtomRadius(atomA.number);
      const rB = getAtomRadius(atomB.number);
      const colA = getAtomColor(atomA.number);
      const colB = getAtomColor(atomB.number);

      // Atom A
      const meshA = new THREE.Mesh(
        new THREE.SphereGeometry(rA, 28, 22),
        new THREE.MeshPhysicalMaterial({
          color: colA,
          roughness: 0.25,
          metalness: 0.3,
          clearcoat: 0.8,
        })
      );
      meshA.position.copy(p1);
      atomsGroup.add(meshA);

      // Atom B
      const meshB = new THREE.Mesh(
        new THREE.SphereGeometry(rB, 28, 22),
        new THREE.MeshPhysicalMaterial({
          color: colB,
          roughness: 0.25,
          metalness: 0.3,
          clearcoat: 0.8,
        })
      );
      meshB.position.copy(p2);
      atomsGroup.add(meshB);

      // Bond visuals
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();

      if (customBond.bondType === 'ionic') {
        // Electrostatic attraction bond
        const bondGeom = new THREE.CylinderGeometry(0.35, 0.35, len * 0.9, 16);
        const bondMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.55,
        });
        const cylinder = new THREE.Mesh(bondGeom, bondMat);
        cylinder.position.copy(mid);
        cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        bondsGroup.add(cylinder);

        // Ionic Transfer Electron
        const transferE = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 16, 12),
          new THREE.MeshBasicMaterial({ color: 0x00ffff })
        );
        transferE.position.copy(p1);
        sharedGroup.add(transferE);
        transferElectronMeshRef.current = transferE;
      } else {
        // Covalent bond tube
        const bondMat = new THREE.MeshPhysicalMaterial({
          color: customBond.bondType === 'polar-covalent' ? 0x818cf8 : 0x06b6d4,
          roughness: 0.2,
          metalness: 0.4,
          clearcoat: 0.9,
        });
        const cylinder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.3, len * 0.9, 16),
          bondMat
        );
        cylinder.position.copy(mid);
        cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        bondsGroup.add(cylinder);

        // 2 Shared electrons
        for (let i = 0; i < 2; i++) {
          const eSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.34, 16, 12),
            new THREE.MeshBasicMaterial({ color: 0x00ffff })
          );
          sharedGroup.add(eSphere);
          sharedElectronsDataRef.current.push({
            mesh: eSphere,
            atom1Pos: p1,
            atom2Pos: p2,
            phase: i * Math.PI,
            speed: 1.2,
          });
        }
      }
    }
  }, [preset, customBond, bondDistanceScale, showElectronCloud, showCharges]);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
      data-testid="three-bonding-canvas"
      aria-label="3D Chemical Bonding and Molecular Simulation Viewport"
    />
  );
};
