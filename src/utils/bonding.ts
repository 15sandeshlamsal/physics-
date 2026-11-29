import { ElementData } from '../types/chemistry';
import { getElement } from './chemistry';

export type BondType = 'nonpolar-covalent' | 'polar-covalent' | 'ionic';

export interface BondPrediction {
  atomA: ElementData;
  atomB: ElementData;
  electronegativityA: number;
  electronegativityB: number;
  deltaEN: number;
  bondType: BondType;
  bondTypeLabel: string;
  description: string;
  electronsSharedOrTransferred: number;
  mechanism: 'sharing' | 'transfer';
  donorAtom?: 'A' | 'B';
  acceptorAtom?: 'A' | 'B';
}

export interface MoleculePreset {
  id: string;
  name: string;
  formula: string;
  type: 'covalent' | 'ionic';
  geometry: 'linear' | 'bent' | 'trigonal-planar' | 'tetrahedral' | 'trigonal-pyramidal' | 'diatomic' | 'crystal-pair';
  angleLabel?: string;
  description: string;
  atoms: {
    atomicNumber: number;
    symbol: string;
    name: string;
    charge?: number;
    position: [number, number, number]; // 3D coordinates relative to molecule center
  }[];
  bonds: {
    atom1Index: number;
    atom2Index: number;
    order: 1 | 2 | 3; // single, double, triple
    type: BondType;
    sharedElectrons: number;
  }[];
}

export const MOLECULE_PRESETS: MoleculePreset[] = [
  {
    id: 'h2',
    name: 'Hydrogen Gas',
    formula: 'H₂',
    type: 'covalent',
    geometry: 'diatomic',
    description: 'Simplest molecule in the universe. Two Hydrogen atoms share their single 1s valence electrons, completing a stable helium-like duplet (1s²).',
    atoms: [
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [-4.2, 0, 0] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [4.2, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 1, type: 'nonpolar-covalent', sharedElectrons: 2 },
    ],
  },
  {
    id: 'o2',
    name: 'Oxygen Gas',
    formula: 'O₂',
    type: 'covalent',
    geometry: 'diatomic',
    description: 'Double covalent bond (O=O). Two oxygen atoms share 2 pairs of electrons (4 electrons total) to each complete an octet of 8 valence electrons.',
    atoms: [
      { atomicNumber: 8, symbol: 'O', name: 'Oxygen', position: [-4.8, 0, 0] },
      { atomicNumber: 8, symbol: 'O', name: 'Oxygen', position: [4.8, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 2, type: 'nonpolar-covalent', sharedElectrons: 4 },
    ],
  },
  {
    id: 'n2',
    name: 'Nitrogen Gas',
    formula: 'N₂',
    type: 'covalent',
    geometry: 'diatomic',
    description: 'Extremely strong triple covalent bond (N≡N). Three electron pairs are shared (6 electrons total), making N₂ remarkably inert.',
    atoms: [
      { atomicNumber: 7, symbol: 'N', name: 'Nitrogen', position: [-4.5, 0, 0] },
      { atomicNumber: 7, symbol: 'N', name: 'Nitrogen', position: [4.5, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 3, type: 'nonpolar-covalent', sharedElectrons: 6 },
    ],
  },
  {
    id: 'h2o',
    name: 'Water',
    formula: 'H₂O',
    type: 'covalent',
    geometry: 'bent',
    angleLabel: '104.5°',
    description: 'Polar covalent bonds. Oxygen pulls electron density strongly (ΔEN = 1.24), creating a permanent dipole with partial negative charge on Oxygen and partial positive on Hydrogens.',
    atoms: [
      { atomicNumber: 8, symbol: 'O', name: 'Oxygen', position: [0, 1.2, 0] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [-5.2, -2.6, 0] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [5.2, -2.6, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 1, type: 'polar-covalent', sharedElectrons: 2 },
      { atom1Index: 0, atom2Index: 2, order: 1, type: 'polar-covalent', sharedElectrons: 2 },
    ],
  },
  {
    id: 'co2',
    name: 'Carbon Dioxide',
    formula: 'CO₂',
    type: 'covalent',
    geometry: 'linear',
    angleLabel: '180°',
    description: 'Linear molecule with two double bonds (O=C=O). Although each C=O bond is polar, the linear symmetry cancels dipole moments, rendering CO₂ nonpolar overall.',
    atoms: [
      { atomicNumber: 6, symbol: 'C', name: 'Carbon', position: [0, 0, 0] },
      { atomicNumber: 8, symbol: 'O', name: 'Oxygen', position: [-6.8, 0, 0] },
      { atomicNumber: 8, symbol: 'O', name: 'Oxygen', position: [6.8, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 2, type: 'polar-covalent', sharedElectrons: 4 },
      { atom1Index: 0, atom2Index: 2, order: 2, type: 'polar-covalent', sharedElectrons: 4 },
    ],
  },
  {
    id: 'ch4',
    name: 'Methane',
    formula: 'CH₄',
    type: 'covalent',
    geometry: 'tetrahedral',
    angleLabel: '109.5°',
    description: 'Tetrahedral geometry with four equivalent single C-H covalent bonds formed by carbon’s sp³ hybridized orbitals.',
    atoms: [
      { atomicNumber: 6, symbol: 'C', name: 'Carbon', position: [0, 0, 0] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [0, 5.5, 0] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [-5.2, -1.8, 0] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [2.6, -1.8, -4.5] },
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [2.6, -1.8, 4.5] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 1, type: 'nonpolar-covalent', sharedElectrons: 2 },
      { atom1Index: 0, atom2Index: 2, order: 1, type: 'nonpolar-covalent', sharedElectrons: 2 },
      { atom1Index: 0, atom2Index: 3, order: 1, type: 'nonpolar-covalent', sharedElectrons: 2 },
      { atom1Index: 0, atom2Index: 4, order: 1, type: 'nonpolar-covalent', sharedElectrons: 2 },
    ],
  },
  {
    id: 'nacl',
    name: 'Sodium Chloride',
    formula: 'NaCl',
    type: 'ionic',
    geometry: 'crystal-pair',
    description: 'Classic ionic bond. Sodium (EN = 0.93) transfers its single 3s valence electron completely to Chlorine (EN = 3.16), forming Na⁺ and Cl⁻ with full outer octets held by powerful Coulombic attraction.',
    atoms: [
      { atomicNumber: 11, symbol: 'Na', name: 'Sodium', charge: 1, position: [-5.5, 0, 0] },
      { atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', charge: -1, position: [5.5, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 1, type: 'ionic', sharedElectrons: 0 },
    ],
  },
  {
    id: 'mgo',
    name: 'Magnesium Oxide',
    formula: 'MgO',
    type: 'ionic',
    geometry: 'crystal-pair',
    description: 'High-lattice-energy ionic bond. Magnesium transfers two 3s valence electrons to Oxygen, forming Mg²⁺ and O²⁻ with strong electrostatic lattice binding.',
    atoms: [
      { atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', charge: 2, position: [-5.2, 0, 0] },
      { atomicNumber: 8, symbol: 'O', name: 'Oxygen', charge: -2, position: [5.2, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 1, type: 'ionic', sharedElectrons: 0 },
    ],
  },
  {
    id: 'hcl',
    name: 'Hydrogen Chloride',
    formula: 'HCl',
    type: 'covalent',
    geometry: 'diatomic',
    description: 'Strongly polar covalent bond (ΔEN = 0.96). Chlorine draws the shared electron pair closer, producing a noticeable dipole moment (Hδ⁺ - Clδ⁻).',
    atoms: [
      { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', position: [-4.5, 0, 0] },
      { atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', position: [4.5, 0, 0] },
    ],
    bonds: [
      { atom1Index: 0, atom2Index: 1, order: 1, type: 'polar-covalent', sharedElectrons: 2 },
    ],
  },
];

/**
 * Predicts bond character between any two elements using Pauling electronegativity
 */
export function predictBond(atomANumber: number, atomBNumber: number): BondPrediction {
  const atomA = getElement(atomANumber);
  const atomB = getElement(atomBNumber);

  const enA = atomA.electronegativity ?? 1.8;
  const enB = atomB.electronegativity ?? 1.8;
  const deltaEN = Math.round(Math.abs(enA - enB) * 100) / 100;

  let bondType: BondType = 'nonpolar-covalent';
  let bondTypeLabel = 'Nonpolar Covalent Bond';
  let mechanism: 'sharing' | 'transfer' = 'sharing';
  let donorAtom: 'A' | 'B' | undefined = undefined;
  let acceptorAtom: 'A' | 'B' | undefined = undefined;
  let description = '';

  if (deltaEN > 1.7) {
    bondType = 'ionic';
    bondTypeLabel = 'Ionic Bond (Electron Transfer)';
    mechanism = 'transfer';
    if (enA < enB) {
      donorAtom = 'A';
      acceptorAtom = 'B';
    } else {
      donorAtom = 'B';
      acceptorAtom = 'A';
    }
    const donor = donorAtom === 'A' ? atomA.name : atomB.name;
    const acceptor = donorAtom === 'A' ? atomB.name : atomA.name;
    description = `Large electronegativity difference (ΔEN = ${deltaEN.toFixed(2)} > 1.7). ${donor} completely transfers valence electron(s) to ${acceptor}, forming oppositely charged ions held together by Coulombic attraction.`;
  } else if (deltaEN > 0.4) {
    bondType = 'polar-covalent';
    bondTypeLabel = 'Polar Covalent Bond (Unequal Sharing)';
    mechanism = 'sharing';
    const moreEN = enA > enB ? atomA.name : atomB.name;
    const lessEN = enA > enB ? atomB.name : atomA.name;
    description = `Moderate electronegativity difference (ΔEN = ${deltaEN.toFixed(2)}). Electrons are shared unequally and spend more time near ${moreEN} (δ⁻) than ${lessEN} (δ⁺).`;
  } else {
    bondType = 'nonpolar-covalent';
    bondTypeLabel = 'Nonpolar Covalent Bond (Equal Sharing)';
    mechanism = 'sharing';
    description = `Negligible electronegativity difference (ΔEN = ${deltaEN.toFixed(2)} ≤ 0.4). Electron pairs are shared nearly equally between the two atoms.`;
  }

  return {
    atomA,
    atomB,
    electronegativityA: enA,
    electronegativityB: enB,
    deltaEN,
    bondType,
    bondTypeLabel,
    description,
    electronsSharedOrTransferred: bondType === 'ionic' ? 1 : 2,
    mechanism,
    donorAtom,
    acceptorAtom,
  };
}
