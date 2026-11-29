export interface ElementData {
  number: number; // Atomic number (protons)
  symbol: string;
  name: string;
  atomicMass: number;
  period: number;
  group: number;
  category: ElementCategory;
  standardNeutrons: number;
  groundStateShells: number[]; // [2, 8, 18, ...]
  groundStateConfig: string; // e.g. "1s² 2s² 2p⁶"
  condensedConfig: string; // e.g. "[Ne] 3s¹"
  electronegativity?: number;
  summary: string;
}

export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

export interface AtomState {
  protons: number;
  neutrons: number;
  electrons: number;
  customShells?: number[]; // If manually overridden
}

export interface ShellInfo {
  n: number;
  letter: string; // K, L, M, N, O, P, Q
  count: number;
  maxCapacity: number; // 2n^2
  orbitals: string[]; // e.g. ["1s"], ["2s", "2p"]
}

export interface SubshellOrbital {
  name: string; // "1s", "2p_x", etc.
  n: number;
  l: number; // 0=s, 1=p, 2=d, 3=f
  m: number;
  electrons: { spin: 1 | -1; id: string }[];
  capacity: number;
}

export interface SelectedParticle {
  type: 'proton' | 'neutron' | 'electron';
  id: string;
  shellIndex?: number;
  quantumNumbers?: {
    n: number;
    l: number;
    ml: number;
    ms: number;
  };
  details: string;
}
