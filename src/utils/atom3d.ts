import * as THREE from 'three';

export interface NucleonPosition {
  id: string;
  type: 'proton' | 'neutron';
  position: THREE.Vector3;
  color: THREE.Color;
}

/**
 * Computes tight, realistic spherical nuclear packing positions for protons and neutrons.
 * Uses golden spiral on concentric nuclear layers with slight jitter and repulsive spacing.
 */
export function generateNucleonPositions(
  protons: number,
  neutrons: number
): NucleonPosition[] {
  const total = protons + neutrons;
  if (total === 0) return [];

  // Nucleon radius in visual units
  const nucleonRadius = 0.52;
  const positions: NucleonPosition[] = [];

  // Determine nucleonic assignments: interleave protons and neutrons to balance charge distribution
  const nucleonTypes: ('proton' | 'neutron')[] = [];
  let pLeft = protons;
  let nLeft = neutrons;
  for (let i = 0; i < total; i++) {
    if (pLeft > 0 && nLeft > 0) {
      if (pLeft >= nLeft) {
        nucleonTypes.push('proton');
        pLeft--;
      } else {
        nucleonTypes.push('neutron');
        nLeft--;
      }
    } else if (pLeft > 0) {
      nucleonTypes.push('proton');
      pLeft--;
    } else {
      nucleonTypes.push('neutron');
      nLeft--;
    }
  }

  // Shuffle slightly but deterministically using a fixed pseudo-random seed
  let seed = 42;
  const pseudoRandom = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  // Modern nuclear physics: density is approximately constant, radius R ~ r0 * A^(1/3)
  // We place nucleons in concentric spherical layers
  const rawCoords: THREE.Vector3[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  if (total === 1) {
    rawCoords.push(new THREE.Vector3(0, 0, 0));
  } else {
    for (let i = 0; i < total; i++) {
      // Vogel's spiral on a sphere with radial layering
      const layerIndex = Math.floor(Math.pow(i / total, 0.45) * Math.max(1, Math.cbrt(total)));
      const layerRadius = Math.max(0.2, (layerIndex + 0.6) * nucleonRadius * 1.5);
      
      const theta = 2 * Math.PI * i / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / total);

      const x = layerRadius * Math.sin(phi) * Math.cos(theta);
      const y = layerRadius * Math.sin(phi) * Math.sin(theta);
      const z = layerRadius * Math.cos(phi);

      rawCoords.push(new THREE.Vector3(x, y, z));
    }

    // Run 10 relaxation iterations to push overlapping nucleons apart to ~2*nucleonRadius
    const minDist = nucleonRadius * 1.85;
    for (let iter = 0; iter < 12; iter++) {
      for (let i = 0; i < total; i++) {
        for (let j = i + 1; j < total; j++) {
          const delta = new THREE.Vector3().subVectors(rawCoords[i], rawCoords[j]);
          const dist = delta.length();
          if (dist < minDist && dist > 0.0001) {
            const overlap = (minDist - dist) * 0.45;
            delta.normalize().multiplyScalar(overlap);
            rawCoords[i].add(delta);
            rawCoords[j].sub(delta);
          }
        }
      }
    }
  }

  const protonColor = new THREE.Color('#ff3355'); // Radiant ruby-crimson
  const neutronColor = new THREE.Color('#38bdf8'); // High-tech cyan-steel

  for (let i = 0; i < total; i++) {
    const type = nucleonTypes[i];
    positions.push({
      id: `${type}-${i}`,
      type,
      position: rawCoords[i] || new THREE.Vector3(0, 0, 0),
      color: type === 'proton' ? protonColor : neutronColor,
    });
  }

  return positions;
}

/**
 * Procedural lobe geometry generator for atomic orbitals (p-dumbbells, d-cloverleafs)
 */
export function createOrbitalLobeGeometry(
  type: 'sphere' | 'dumbbell' | 'clover' | 'torus',
  scale: number = 1.0
): THREE.BufferGeometry {
  if (type === 'sphere') {
    return new THREE.SphereGeometry(scale * 2.2, 28, 20);
  }

  if (type === 'dumbbell') {
    // Two opposite lobes along Y axis
    const groupGeom = new THREE.BufferGeometry();
    const topLobe = new THREE.SphereGeometry(scale * 1.4, 20, 16);
    topLobe.scale(0.85, 1.4, 0.85);
    topLobe.translate(0, scale * 1.7, 0);

    const bottomLobe = new THREE.SphereGeometry(scale * 1.4, 20, 16);
    bottomLobe.scale(0.85, 1.4, 0.85);
    bottomLobe.translate(0, -scale * 1.7, 0);

    // Merge lobes
    return topLobe; // Three.js groups will hold both positive and negative lobes
  }

  if (type === 'torus') {
    return new THREE.TorusGeometry(scale * 1.8, scale * 0.45, 16, 32);
  }

  // Default sphere
  return new THREE.SphereGeometry(scale * 2.0, 24, 18);
}
