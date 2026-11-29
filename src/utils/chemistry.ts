import { ElementCategory, ElementData, ShellInfo, SubshellOrbital } from '../types/chemistry';

// Periodic Table data for elements 1-118
export const PERIODIC_TABLE: ElementData[] = [
  {
    number: 1,
    symbol: 'H',
    name: 'Hydrogen',
    atomicMass: 1.008,
    period: 1,
    group: 1,
    category: 'reactive-nonmetal',
    standardNeutrons: 0,
    groundStateShells: [1],
    groundStateConfig: '1s¹',
    condensedConfig: '1s¹',
    electronegativity: 2.2,
    summary: 'The lightest and most abundant chemical substance in the Universe.',
  },
  {
    number: 2,
    symbol: 'He',
    name: 'Helium',
    atomicMass: 4.0026,
    period: 1,
    group: 18,
    category: 'noble-gas',
    standardNeutrons: 2,
    groundStateShells: [2],
    groundStateConfig: '1s²',
    condensedConfig: '1s²',
    summary: 'A colorless, odorless, tasteless, non-toxic, inert, monatomic noble gas.',
  },
  {
    number: 3,
    symbol: 'Li',
    name: 'Lithium',
    atomicMass: 6.94,
    period: 2,
    group: 1,
    category: 'alkali-metal',
    standardNeutrons: 4,
    groundStateShells: [2, 1],
    groundStateConfig: '1s² 2s¹',
    condensedConfig: '[He] 2s¹',
    electronegativity: 0.98,
    summary: 'A soft, silvery-white alkali metal with the lowest density of all metals.',
  },
  {
    number: 4,
    symbol: 'Be',
    name: 'Beryllium',
    atomicMass: 9.0122,
    period: 2,
    group: 2,
    category: 'alkaline-earth',
    standardNeutrons: 5,
    groundStateShells: [2, 2],
    groundStateConfig: '1s² 2s²',
    condensedConfig: '[He] 2s²',
    electronegativity: 1.57,
    summary: 'A relatively rare metal in the universe, formed mostly by cosmic spallation.',
  },
  {
    number: 5,
    symbol: 'B',
    name: 'Boron',
    atomicMass: 10.81,
    period: 2,
    group: 13,
    category: 'metalloid',
    standardNeutrons: 6,
    groundStateShells: [2, 3],
    groundStateConfig: '1s² 2s² 2p¹',
    condensedConfig: '[He] 2s² 2p¹',
    electronegativity: 2.04,
    summary: 'A low-abundance metalloid produced entirely by cosmic ray spallation.',
  },
  {
    number: 6,
    symbol: 'C',
    name: 'Carbon',
    atomicMass: 12.011,
    period: 2,
    group: 14,
    category: 'reactive-nonmetal',
    standardNeutrons: 6,
    groundStateShells: [2, 4],
    groundStateConfig: '1s² 2s² 2p²',
    condensedConfig: '[He] 2s² 2p²',
    electronegativity: 2.55,
    summary: 'The chemical basis of all known organic life, capable of forming stable bonds with many elements.',
  },
  {
    number: 7,
    symbol: 'N',
    name: 'Nitrogen',
    atomicMass: 14.007,
    period: 2,
    group: 15,
    category: 'reactive-nonmetal',
    standardNeutrons: 7,
    groundStateShells: [2, 5],
    groundStateConfig: '1s² 2s² 2p³',
    condensedConfig: '[He] 2s² 2p³',
    electronegativity: 3.04,
    summary: 'Constitutes about 78% of Earth’s atmosphere as diatomic gas N₂.',
  },
  {
    number: 8,
    symbol: 'O',
    name: 'Oxygen',
    atomicMass: 15.999,
    period: 2,
    group: 16,
    category: 'reactive-nonmetal',
    standardNeutrons: 8,
    groundStateShells: [2, 6],
    groundStateConfig: '1s² 2s² 2p⁴',
    condensedConfig: '[He] 2s² 2p⁴',
    electronegativity: 3.44,
    summary: 'A highly reactive nonmetal and oxidizing agent that forms oxides with almost all elements.',
  },
  {
    number: 9,
    symbol: 'F',
    name: 'Fluorine',
    atomicMass: 18.998,
    period: 2,
    group: 17,
    category: 'reactive-nonmetal',
    standardNeutrons: 10,
    groundStateShells: [2, 7],
    groundStateConfig: '1s² 2s² 2p⁵',
    condensedConfig: '[He] 2s² 2p⁵',
    electronegativity: 3.98,
    summary: 'The most electronegative and chemically reactive of all chemical elements.',
  },
  {
    number: 10,
    symbol: 'Ne',
    name: 'Neon',
    atomicMass: 20.180,
    period: 2,
    group: 18,
    category: 'noble-gas',
    standardNeutrons: 10,
    groundStateShells: [2, 8],
    groundStateConfig: '1s² 2s² 2p⁶',
    condensedConfig: '[He] 2s² 2p⁶',
    summary: 'Gives a reddish-orange glow in high-voltage electrical discharge signs.',
  },
  {
    number: 11,
    symbol: 'Na',
    name: 'Sodium',
    atomicMass: 22.990,
    period: 3,
    group: 1,
    category: 'alkali-metal',
    standardNeutrons: 12,
    groundStateShells: [2, 8, 1],
    groundStateConfig: '1s² 2s² 2p⁶ 3s¹',
    condensedConfig: '[Ne] 3s¹',
    electronegativity: 0.93,
    summary: 'A soft, reactive alkali metal that readily loses its single valence electron.',
  },
  {
    number: 12,
    symbol: 'Mg',
    name: 'Magnesium',
    atomicMass: 24.305,
    period: 3,
    group: 2,
    category: 'alkaline-earth',
    standardNeutrons: 12,
    groundStateShells: [2, 8, 2],
    groundStateConfig: '1s² 2s² 2p⁶ 3s²',
    condensedConfig: '[Ne] 3s²',
    electronegativity: 1.31,
    summary: 'A shiny gray solid essential for biological cellular chemistry and enzymes.',
  },
  {
    number: 13,
    symbol: 'Al',
    name: 'Aluminium',
    atomicMass: 26.982,
    period: 3,
    group: 13,
    category: 'post-transition',
    standardNeutrons: 14,
    groundStateShells: [2, 8, 3],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p¹',
    condensedConfig: '[Ne] 3s² 3p¹',
    electronegativity: 1.61,
    summary: 'A lightweight, silvery metal with remarkable corrosion resistance due to passivation.',
  },
  {
    number: 14,
    symbol: 'Si',
    name: 'Silicon',
    atomicMass: 28.085,
    period: 3,
    group: 14,
    category: 'metalloid',
    standardNeutrons: 14,
    groundStateShells: [2, 8, 4],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p²',
    condensedConfig: '[Ne] 3s² 3p²',
    electronegativity: 1.9,
    summary: 'A semiconductor metalloid forming the foundation of modern digital electronics.',
  },
  {
    number: 15,
    symbol: 'P',
    name: 'Phosphorus',
    atomicMass: 30.974,
    period: 3,
    group: 15,
    category: 'reactive-nonmetal',
    standardNeutrons: 16,
    groundStateShells: [2, 8, 5],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p³',
    condensedConfig: '[Ne] 3s² 3p³',
    electronegativity: 2.19,
    summary: 'Essential for DNA, RNA, ATP and cell membranes.',
  },
  {
    number: 16,
    symbol: 'S',
    name: 'Sulfur',
    atomicMass: 32.06,
    period: 3,
    group: 16,
    category: 'reactive-nonmetal',
    standardNeutrons: 16,
    groundStateShells: [2, 8, 6],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁴',
    condensedConfig: '[Ne] 3s² 3p⁴',
    electronegativity: 2.58,
    summary: 'Bright yellow crystalline solid at room temperature, forming polyatomic octasulfur rings.',
  },
  {
    number: 17,
    symbol: 'Cl',
    name: 'Chlorine',
    atomicMass: 35.45,
    period: 3,
    group: 17,
    category: 'reactive-nonmetal',
    standardNeutrons: 18,
    groundStateShells: [2, 8, 7],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁵',
    condensedConfig: '[Ne] 3s² 3p⁵',
    electronegativity: 3.16,
    summary: 'Yellow-green halogen gas, strongly oxidizing and component of common table salt.',
  },
  {
    number: 18,
    symbol: 'Ar',
    name: 'Argon',
    atomicMass: 39.948,
    period: 3,
    group: 18,
    category: 'noble-gas',
    standardNeutrons: 22,
    groundStateShells: [2, 8, 8],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶',
    condensedConfig: '[Ne] 3s² 3p⁶',
    summary: 'The third-most abundant gas in Earth’s atmosphere, frequently used as an inert shielding gas.',
  },
  {
    number: 19,
    symbol: 'K',
    name: 'Potassium',
    atomicMass: 39.098,
    period: 4,
    group: 1,
    category: 'alkali-metal',
    standardNeutrons: 20,
    groundStateShells: [2, 8, 8, 1],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹',
    condensedConfig: '[Ar] 4s¹',
    electronegativity: 0.82,
    summary: 'Soft silvery metal; potassium ions are crucial for nerve transmission and electrolyte balance.',
  },
  {
    number: 20,
    symbol: 'Ca',
    name: 'Calcium',
    atomicMass: 40.078,
    period: 4,
    group: 2,
    category: 'alkaline-earth',
    standardNeutrons: 20,
    groundStateShells: [2, 8, 8, 2],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s²',
    condensedConfig: '[Ar] 4s²',
    electronegativity: 1.0,
    summary: 'Fifth most abundant element in Earth’s crust and the most abundant metal in the human body.',
  },
  {
    number: 26,
    symbol: 'Fe',
    name: 'Iron',
    atomicMass: 55.845,
    period: 4,
    group: 8,
    category: 'transition-metal',
    standardNeutrons: 30,
    groundStateShells: [2, 8, 14, 2],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²',
    condensedConfig: '[Ar] 3d⁶ 4s²',
    electronegativity: 1.83,
    summary: 'The most common element on Earth by mass, central to hemoglobin for oxygen transport.',
  },
  {
    number: 29,
    symbol: 'Cu',
    name: 'Copper',
    atomicMass: 63.546,
    period: 4,
    group: 11,
    category: 'transition-metal',
    standardNeutrons: 35,
    groundStateShells: [2, 8, 18, 1],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s¹',
    condensedConfig: '[Ar] 3d¹⁰ 4s¹',
    electronegativity: 1.9,
    summary: 'Soft, malleable, and ductile metal with very high thermal and electrical conductivity.',
  },
  {
    number: 30,
    symbol: 'Zn',
    name: 'Zinc',
    atomicMass: 65.38,
    period: 4,
    group: 12,
    category: 'transition-metal',
    standardNeutrons: 35,
    groundStateShells: [2, 8, 18, 2],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s²',
    condensedConfig: '[Ar] 3d¹⁰ 4s²',
    electronegativity: 1.65,
    summary: 'A slightly brittle metal at room temperature with high resistance to oxidation.',
  },
  {
    number: 35,
    symbol: 'Br',
    name: 'Bromine',
    atomicMass: 79.904,
    period: 4,
    group: 17,
    category: 'reactive-nonmetal',
    standardNeutrons: 45,
    groundStateShells: [2, 8, 18, 7],
    groundStateConfig: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁵',
    condensedConfig: '[Ar] 3d¹⁰ 4s² 4p⁵',
    electronegativity: 2.96,
    summary: 'The only nonmetallic chemical element that is an amber-red liquid at standard conditions.',
  },
  {
    number: 36,
    symbol: 'Kr',
    name: 'Krypton',
    atomicMass: 83.798,
    period: 4,
    group: 18,
    category: 'noble-gas',
    standardNeutrons: 48,
    groundStateShells: [2, 8, 18, 8],
    groundStateConfig: '[Ar] 3d¹⁰ 4s² 4p⁶',
    condensedConfig: '[Ar] 3d¹⁰ 4s² 4p⁶',
    summary: 'A dense noble gas used in fluorescent lighting and photographic flashes.',
  },
  {
    number: 47,
    symbol: 'Ag',
    name: 'Silver',
    atomicMass: 107.87,
    period: 5,
    group: 11,
    category: 'transition-metal',
    standardNeutrons: 61,
    groundStateShells: [2, 8, 18, 18, 1],
    groundStateConfig: '[Kr] 4d¹⁰ 5s¹',
    condensedConfig: '[Kr] 4d¹⁰ 5s¹',
    electronegativity: 1.93,
    summary: 'Exhibits the highest electrical conductivity, thermal conductivity, and reflectivity of any metal.',
  },
  {
    number: 53,
    symbol: 'I',
    name: 'Iodine',
    atomicMass: 126.90,
    period: 5,
    group: 17,
    category: 'reactive-nonmetal',
    standardNeutrons: 74,
    groundStateShells: [2, 8, 18, 18, 7],
    groundStateConfig: '[Kr] 4d¹⁰ 5s² 5p⁵',
    condensedConfig: '[Kr] 4d¹⁰ 5s² 5p⁵',
    electronegativity: 2.66,
    summary: 'A lustrous purple-black solid that sublimes into a violet gas; vital for thyroid hormones.',
  },
  {
    number: 54,
    symbol: 'Xe',
    name: 'Xenon',
    atomicMass: 131.29,
    period: 5,
    group: 18,
    category: 'noble-gas',
    standardNeutrons: 77,
    groundStateShells: [2, 8, 18, 18, 8],
    groundStateConfig: '[Kr] 4d¹⁰ 5s² 5p⁶',
    condensedConfig: '[Kr] 4d¹⁰ 5s² 5p⁶',
    summary: 'Heavy noble gas used in ion thrusters for spacecraft propulsion.',
  },
  {
    number: 79,
    symbol: 'Au',
    name: 'Gold',
    atomicMass: 196.97,
    period: 6,
    group: 11,
    category: 'transition-metal',
    standardNeutrons: 118,
    groundStateShells: [2, 8, 18, 32, 18, 1],
    groundStateConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
    condensedConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
    electronegativity: 2.54,
    summary: 'A bright, dense, soft, malleable, and ductile noble metal prized for jewelry and electronics.',
  },
  {
    number: 80,
    symbol: 'Hg',
    name: 'Mercury',
    atomicMass: 200.59,
    period: 6,
    group: 12,
    category: 'transition-metal',
    standardNeutrons: 121,
    groundStateShells: [2, 8, 18, 32, 18, 2],
    groundStateConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s²',
    condensedConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s²',
    electronegativity: 2.0,
    summary: 'The only metallic element that is liquid at standard conditions for temperature and pressure.',
  },
  {
    number: 82,
    symbol: 'Pb',
    name: 'Lead',
    atomicMass: 207.2,
    period: 6,
    group: 14,
    category: 'post-transition',
    standardNeutrons: 125,
    groundStateShells: [2, 8, 18, 32, 18, 4],
    groundStateConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²',
    condensedConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²',
    electronegativity: 1.87,
    summary: 'A heavy metal denser than most common materials; final end-product of several radioactive decay chains.',
  },
  {
    number: 92,
    symbol: 'U',
    name: 'Uranium',
    atomicMass: 238.03,
    period: 7,
    group: 3,
    category: 'actinide',
    standardNeutrons: 146,
    groundStateShells: [2, 8, 18, 32, 21, 9, 2],
    groundStateConfig: '[Rn] 5f³ 6d¹ 7s²',
    condensedConfig: '[Rn] 5f³ 6d¹ 7s²',
    electronegativity: 1.38,
    summary: 'A radioactive actinide metal used as fuel in nuclear reactors and primary constituent of nuclear weapons.',
  },
  {
    number: 118,
    symbol: 'Og',
    name: 'Oganesson',
    atomicMass: 294,
    period: 7,
    group: 18,
    category: 'noble-gas',
    standardNeutrons: 176,
    groundStateShells: [2, 8, 18, 32, 32, 18, 8],
    groundStateConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶',
    condensedConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶',
    summary: 'A synthetic transactinide element with the highest atomic number and atomic mass synthesized to date.',
  },
];

// Helper to fill in or generate any element from 1 to 118
const ELEMENT_NAMES_SYMBOLS: [string, string, ElementCategory][] = [
  ['Hydrogen', 'H', 'reactive-nonmetal'],
  ['Helium', 'He', 'noble-gas'],
  ['Lithium', 'Li', 'alkali-metal'],
  ['Beryllium', 'Be', 'alkaline-earth'],
  ['Boron', 'B', 'metalloid'],
  ['Carbon', 'C', 'reactive-nonmetal'],
  ['Nitrogen', 'N', 'reactive-nonmetal'],
  ['Oxygen', 'O', 'reactive-nonmetal'],
  ['Fluorine', 'F', 'reactive-nonmetal'],
  ['Neon', 'Ne', 'noble-gas'],
  ['Sodium', 'Na', 'alkali-metal'],
  ['Magnesium', 'Mg', 'alkaline-earth'],
  ['Aluminium', 'Al', 'post-transition'],
  ['Silicon', 'Si', 'metalloid'],
  ['Phosphorus', 'P', 'reactive-nonmetal'],
  ['Sulfur', 'S', 'reactive-nonmetal'],
  ['Chlorine', 'Cl', 'reactive-nonmetal'],
  ['Argon', 'Ar', 'noble-gas'],
  ['Potassium', 'K', 'alkali-metal'],
  ['Calcium', 'Ca', 'alkaline-earth'],
  ['Scandium', 'Sc', 'transition-metal'],
  ['Titanium', 'Ti', 'transition-metal'],
  ['Vanadium', 'V', 'transition-metal'],
  ['Chromium', 'Cr', 'transition-metal'],
  ['Manganese', 'Mn', 'transition-metal'],
  ['Iron', 'Fe', 'transition-metal'],
  ['Cobalt', 'Co', 'transition-metal'],
  ['Nickel', 'Ni', 'transition-metal'],
  ['Copper', 'Cu', 'transition-metal'],
  ['Zinc', 'Zn', 'transition-metal'],
  ['Gallium', 'Ga', 'post-transition'],
  ['Germanium', 'Ge', 'metalloid'],
  ['Arsenic', 'As', 'metalloid'],
  ['Selenium', 'Se', 'reactive-nonmetal'],
  ['Bromine', 'Br', 'reactive-nonmetal'],
  ['Krypton', 'Kr', 'noble-gas'],
  ['Rubidium', 'Rb', 'alkali-metal'],
  ['Strontium', 'Sr', 'alkaline-earth'],
  ['Yttrium', 'Y', 'transition-metal'],
  ['Zirconium', 'Zr', 'transition-metal'],
  ['Niobium', 'Nb', 'transition-metal'],
  ['Molybdenum', 'Mo', 'transition-metal'],
  ['Technetium', 'Tc', 'transition-metal'],
  ['Ruthenium', 'Ru', 'transition-metal'],
  ['Rhodium', 'Rh', 'transition-metal'],
  ['Palladium', 'Pd', 'transition-metal'],
  ['Silver', 'Ag', 'transition-metal'],
  ['Cadmium', 'Cd', 'transition-metal'],
  ['Indium', 'In', 'post-transition'],
  ['Tin', 'Sn', 'post-transition'],
  ['Antimony', 'Sb', 'metalloid'],
  ['Tellurium', 'Te', 'metalloid'],
  ['Iodine', 'I', 'reactive-nonmetal'],
  ['Xenon', 'Xe', 'noble-gas'],
  ['Caesium', 'Cs', 'alkali-metal'],
  ['Barium', 'Ba', 'alkaline-earth'],
  ['Lanthanum', 'La', 'lanthanide'],
  ['Cerium', 'Ce', 'lanthanide'],
  ['Praseodymium', 'Pr', 'lanthanide'],
  ['Neodymium', 'Nd', 'lanthanide'],
  ['Promethium', 'Pm', 'lanthanide'],
  ['Samarium', 'Sm', 'lanthanide'],
  ['Europium', 'Eu', 'lanthanide'],
  ['Gadolinium', 'Gd', 'lanthanide'],
  ['Terbium', 'Tb', 'lanthanide'],
  ['Dysprosium', 'Dy', 'lanthanide'],
  ['Holmium', 'Ho', 'lanthanide'],
  ['Erbium', 'Er', 'lanthanide'],
  ['Thulium', 'Tm', 'lanthanide'],
  ['Ytterbium', 'Yb', 'lanthanide'],
  ['Lutetium', 'Lu', 'lanthanide'],
  ['Hafnium', 'Hf', 'transition-metal'],
  ['Tantalum', 'Ta', 'transition-metal'],
  ['Tungsten', 'W', 'transition-metal'],
  ['Rhenium', 'Re', 'transition-metal'],
  ['Osmium', 'Os', 'transition-metal'],
  ['Iridium', 'Ir', 'transition-metal'],
  ['Platinum', 'Pt', 'transition-metal'],
  ['Gold', 'Au', 'transition-metal'],
  ['Mercury', 'Hg', 'transition-metal'],
  ['Thallium', 'Tl', 'post-transition'],
  ['Lead', 'Pb', 'post-transition'],
  ['Bismuth', 'Bi', 'post-transition'],
  ['Polonium', 'Po', 'post-transition'],
  ['Astatine', 'At', 'metalloid'],
  ['Radon', 'Rn', 'noble-gas'],
  ['Francium', 'Fr', 'alkali-metal'],
  ['Radium', 'Ra', 'alkaline-earth'],
  ['Actinium', 'Ac', 'actinide'],
  ['Thorium', 'Th', 'actinide'],
  ['Protactinium', 'Pa', 'actinide'],
  ['Uranium', 'U', 'actinide'],
  ['Neptunium', 'Np', 'actinide'],
  ['Plutonium', 'Pu', 'actinide'],
  ['Americium', 'Am', 'actinide'],
  ['Curium', 'Cm', 'actinide'],
  ['Berkelium', 'Bk', 'actinide'],
  ['Californium', 'Cf', 'actinide'],
  ['Einsteinium', 'Es', 'actinide'],
  ['Fermium', 'Fm', 'actinide'],
  ['Mendelevium', 'Md', 'actinide'],
  ['Nobelium', 'No', 'actinide'],
  ['Lawrencium', 'Lr', 'actinide'],
  ['Rutherfordium', 'Rf', 'transition-metal'],
  ['Dubnium', 'Db', 'transition-metal'],
  ['Seaborgium', 'Sg', 'transition-metal'],
  ['Bohrium', 'Bh', 'transition-metal'],
  ['Hassium', 'Hs', 'transition-metal'],
  ['Meitnerium', 'Mt', 'unknown'],
  ['Darmstadtium', 'Ds', 'unknown'],
  ['Roentgenium', 'Rg', 'unknown'],
  ['Copernicium', 'Cn', 'transition-metal'],
  ['Nihonium', 'Nh', 'unknown'],
  ['Flerovium', 'Fl', 'post-transition'],
  ['Moscovium', 'Mc', 'unknown'],
  ['Livermorium', 'Lv', 'unknown'],
  ['Tennessine', 'Ts', 'unknown'],
  ['Oganesson', 'Og', 'noble-gas'],
];

// Aufbau subshell filling order: [n, l, capacity, label]
export interface SubshellDef {
  n: number;
  l: number; // 0=s, 1=p, 2=d, 3=f
  subshell: string; // 's', 'p', 'd', 'f'
  label: string; // '1s', '2s', '2p', etc.
  capacity: number;
}

export const AUFBAU_ORDER: SubshellDef[] = [
  { n: 1, l: 0, subshell: 's', label: '1s', capacity: 2 },
  { n: 2, l: 0, subshell: 's', label: '2s', capacity: 2 },
  { n: 2, l: 1, subshell: 'p', label: '2p', capacity: 6 },
  { n: 3, l: 0, subshell: 's', label: '3s', capacity: 2 },
  { n: 3, l: 1, subshell: 'p', label: '3p', capacity: 6 },
  { n: 4, l: 0, subshell: 's', label: '4s', capacity: 2 },
  { n: 3, l: 2, subshell: 'd', label: '3d', capacity: 10 },
  { n: 4, l: 1, subshell: 'p', label: '4p', capacity: 6 },
  { n: 5, l: 0, subshell: 's', label: '5s', capacity: 2 },
  { n: 4, l: 2, subshell: 'd', label: '4d', capacity: 10 },
  { n: 5, l: 1, subshell: 'p', label: '5p', capacity: 6 },
  { n: 6, l: 0, subshell: 's', label: '6s', capacity: 2 },
  { n: 4, l: 3, subshell: 'f', label: '4f', capacity: 14 },
  { n: 5, l: 2, subshell: 'd', label: '5d', capacity: 10 },
  { n: 6, l: 1, subshell: 'p', label: '6p', capacity: 6 },
  { n: 7, l: 0, subshell: 's', label: '7s', capacity: 2 },
  { n: 5, l: 3, subshell: 'f', label: '5f', capacity: 14 },
  { n: 6, l: 2, subshell: 'd', label: '6d', capacity: 10 },
  { n: 7, l: 1, subshell: 'p', label: '7p', capacity: 6 },
];

export const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

export function getElement(atomicNumber: number): ElementData {
  const existing = PERIODIC_TABLE.find((e) => e.number === atomicNumber);
  if (existing) return existing;

  const idx = atomicNumber - 1;
  const tuple = ELEMENT_NAMES_SYMBOLS[idx] || [
    `Element ${atomicNumber}`,
    `E${atomicNumber}`,
    'unknown',
  ];
  const name = tuple[0];
  const symbol = tuple[1];
  const category = tuple[2];

  // Estimate standard neutrons: ~ N/Z ratio ~ 1 for light elements, up to 1.5 for heavy
  const standardNeutrons =
    atomicNumber <= 20
      ? atomicNumber
      : Math.round(atomicNumber * (1 + 0.005 * atomicNumber));

  const shells = calculateElectronShells(atomicNumber);
  const config = calculateElectronConfiguration(atomicNumber);

  return {
    number: atomicNumber,
    symbol,
    name,
    atomicMass: Math.round((atomicNumber + standardNeutrons) * 10) / 10,
    period: shells.length,
    group: 1,
    category,
    standardNeutrons,
    groundStateShells: shells,
    groundStateConfig: config.fullConfig,
    condensedConfig: config.condensedConfig,
    summary: `Chemical element with atomic number ${atomicNumber}.`,
  };
}

/**
 * Calculates electron configuration for any given electron count using Aufbau principle
 */
export function calculateElectronConfiguration(electronCount: number): {
  subshells: { label: string; count: number; n: number; l: number }[];
  fullConfig: string;
  condensedConfig: string;
} {
  let remaining = Math.max(0, electronCount);
  const subshells: { label: string; count: number; n: number; l: number }[] = [];

  for (const def of AUFBAU_ORDER) {
    if (remaining <= 0) break;
    const count = Math.min(remaining, def.capacity);
    subshells.push({
      label: def.label,
      count,
      n: def.n,
      l: def.l,
    });
    remaining -= count;
  }

  // Handle any excess electrons beyond 118 if user inputs high number
  if (remaining > 0) {
    subshells.push({
      label: '8s',
      count: Math.min(remaining, 2),
      n: 8,
      l: 0,
    });
    remaining -= Math.min(remaining, 2);
    if (remaining > 0) {
      subshells.push({
        label: '5g',
        count: remaining,
        n: 5,
        l: 4,
      });
    }
  }

  const superscriptMap: Record<string, string> = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };

  const toSuperscript = (num: number) =>
    num
      .toString()
      .split('')
      .map((c) => superscriptMap[c] || c)
      .join('');

  const fullConfig = subshells
    .map((s) => `${s.label}${toSuperscript(s.count)}`)
    .join(' ');

  // Condensed noble gas calculation
  const nobleGases = [
    { symbol: 'Rn', count: 86 },
    { symbol: 'Xe', count: 54 },
    { symbol: 'Kr', count: 36 },
    { symbol: 'Ar', count: 18 },
    { symbol: 'Ne', count: 10 },
    { symbol: 'He', count: 2 },
  ];

  let condensedConfig = fullConfig;
  for (const ng of nobleGases) {
    if (electronCount > ng.count) {
      // Find subshells after the noble gas count
      let accum = 0;
      const afterSubshells: typeof subshells = [];
      for (const s of subshells) {
        accum += s.count;
        if (accum > ng.count) {
          const surplus = accum - ng.count;
          if (surplus < s.count) {
            afterSubshells.push({ ...s, count: surplus });
          } else {
            afterSubshells.push(s);
          }
        }
      }
      condensedConfig = `[${ng.symbol}] ` + afterSubshells.map((s) => `${s.label}${toSuperscript(s.count)}`).join(' ');
      break;
    }
  }

  return { subshells, fullConfig, condensedConfig };
}

/**
 * Calculates electron distribution across shells n=1,2,3,4,5,6,7 from subshells
 */
export function calculateElectronShells(electronCount: number): number[] {
  const { subshells } = calculateElectronConfiguration(electronCount);
  const shellMap = new Map<number, number>();

  for (const s of subshells) {
    shellMap.set(s.n, (shellMap.get(s.n) || 0) + s.count);
  }

  const maxN = Math.max(...Array.from(shellMap.keys()), 1);
  const shells: number[] = [];
  for (let n = 1; n <= maxN; n++) {
    shells.push(shellMap.get(n) || 0);
  }
  return shells;
}

/**
 * Shell maximum capacity based on Bohr 2n^2
 */
export function getMaxShellCapacity(n: number): number {
  return 2 * n * n;
}

export function getShellInfos(shells: number[]): ShellInfo[] {
  return shells.map((count, index) => {
    const n = index + 1;
    const letter = SHELL_LETTERS[index] || `Shell ${n}`;
    const maxCapacity = getMaxShellCapacity(n);
    const orbitals: string[] = [];
    if (n === 1) orbitals.push('1s');
    else if (n === 2) orbitals.push('2s', '2p');
    else if (n === 3) orbitals.push('3s', '3p', '3d');
    else if (n === 4) orbitals.push('4s', '4p', '4d', '4f');
    else orbitals.push(`${n}s`, `${n}p`, `${n}d`, `${n}f`);

    return { n, letter, count, maxCapacity, orbitals };
  });
}

/**
 * Generates Hund's rule orbital diagram boxes with spin states
 */
export function generateOrbitalDiagram(electronCount: number): SubshellOrbital[] {
  const result: SubshellOrbital[] = [];
  let remaining = Math.max(0, electronCount);

  for (const def of AUFBAU_ORDER) {
    if (remaining <= 0) break;
    const subshellElectrons = Math.min(remaining, def.capacity);
    remaining -= subshellElectrons;

    // Number of individual orbital boxes: s=1, p=3, d=5, f=7
    const numBoxes = 2 * def.l + 1;
    const subshellLabels =
      def.l === 0
        ? [def.label]
        : def.l === 1
        ? [`${def.label}_x`, `${def.label}_y`, `${def.label}_z`]
        : Array.from({ length: numBoxes }, (_, i) => `${def.label}_${i + 1}`);

    // Distribute according to Hund's rule: single occupancy first with spin +1/2
    const boxes: { spin: 1 | -1; id: string }[][] = Array.from(
      { length: numBoxes },
      () => []
    );

    // Pass 1: add spin +1/2 (spin up) to each box
    let added = 0;
    for (let i = 0; i < numBoxes && added < subshellElectrons; i++) {
      boxes[i].push({ spin: 1, id: `${def.label}-b${i}-up` });
      added++;
    }

    // Pass 2: pair with spin -1/2 (spin down)
    for (let i = 0; i < numBoxes && added < subshellElectrons; i++) {
      boxes[i].push({ spin: -1, id: `${def.label}-b${i}-down` });
      added++;
    }

    for (let i = 0; i < numBoxes; i++) {
      result.push({
        name: subshellLabels[i],
        n: def.n,
        l: def.l,
        m: i - def.l,
        electrons: boxes[i],
        capacity: 2,
      });
    }
  }

  return result;
}

/**
 * Isotope and stability calculation
 */
export function getIsotopeInfo(protons: number, neutrons: number): {
  massNumber: number;
  isStable: boolean;
  stabilityLabel: string;
  nzRatio: number;
  decayMode?: string;
} {
  const massNumber = protons + neutrons;
  if (protons === 0) {
    return {
      massNumber,
      isStable: false,
      stabilityLabel: 'Free neutron (unbound)',
      nzRatio: Infinity,
      decayMode: 'Beta decay (half-life ~14m)',
    };
  }

  const nzRatio = neutrons / protons;

  // Well known stable nuclides benchmark
  if (protons === 1 && (neutrons === 0 || neutrons === 1)) {
    return {
      massNumber,
      isStable: true,
      stabilityLabel: neutrons === 0 ? 'Protium (Stable)' : 'Deuterium (Stable)',
      nzRatio,
    };
  }
  if (protons === 1 && neutrons === 2) {
    return {
      massNumber,
      isStable: false,
      stabilityLabel: 'Tritium (Radioactive)',
      nzRatio,
      decayMode: 'β⁻ decay (~12.3 yr)',
    };
  }
  if (protons === 6 && (neutrons === 6 || neutrons === 7)) {
    return {
      massNumber,
      isStable: true,
      stabilityLabel: `Carbon-${massNumber} (Stable)`,
      nzRatio,
    };
  }
  if (protons === 6 && neutrons === 8) {
    return {
      massNumber,
      isStable: false,
      stabilityLabel: 'Carbon-14 (Radioactive)',
      nzRatio,
      decayMode: 'β⁻ decay (~5,730 yr)',
    };
  }

  // General nuclear band of stability criteria:
  // For Z <= 20, stable N/Z is ~1.0
  // For Z = 80, stable N/Z is ~1.5
  // Z > 82 has NO primordial stable isotopes (Lead is heaviest stable)
  let idealRatio = 1.0;
  if (protons > 20) {
    idealRatio = 1.0 + 0.5 * ((protons - 20) / (82 - 20));
  }

  const diff = Math.abs(nzRatio - idealRatio);
  const isStable = protons <= 82 && diff < 0.22 && neutrons >= (protons > 1 ? 1 : 0);

  let stabilityLabel = isStable ? 'Stable Isotope' : 'Unstable / Radioactive';
  let decayMode: string | undefined = undefined;

  if (protons > 82) {
    stabilityLabel = 'Radioactive (Heavy element, Z > 82)';
    decayMode = 'α-decay / Fission';
  } else if (!isStable) {
    if (nzRatio > idealRatio) {
      decayMode = 'β⁻ emission (neutron rich)';
    } else {
      decayMode = 'β⁺ emission / Electron capture (proton rich)';
    }
  }

  return { massNumber, isStable, stabilityLabel, nzRatio, decayMode };
}

/**
 * Computes net charge and ion state label
 */
export function getChargeInfo(protons: number, electrons: number): {
  netCharge: number;
  chargeFormatted: string;
  ionType: 'neutral' | 'cation' | 'anion';
  ionLabel: string;
} {
  const netCharge = protons - electrons;
  let chargeFormatted = '0';
  let ionType: 'neutral' | 'cation' | 'anion' = 'neutral';
  let ionLabel = 'Neutral Atom';

  if (netCharge > 0) {
    chargeFormatted = netCharge === 1 ? '+1' : `+${netCharge}`;
    ionType = 'cation';
    ionLabel = `Cation (${chargeFormatted})`;
  } else if (netCharge < 0) {
    chargeFormatted = `${netCharge}`;
    ionType = 'anion';
    ionLabel = `Anion (${chargeFormatted})`;
  }

  return { netCharge, chargeFormatted, ionType, ionLabel };
}

// Fundamental physical constants in unified atomic mass units (u / amu)
export const PROTON_MASS_U = 1.007276466621;
export const NEUTRON_MASS_U = 1.00866491588;
export const ELECTRON_MASS_U = 0.000548579909;
export const AMU_TO_GRAMS = 1.6605390666e-24;
export const AMU_TO_MEV = 931.4940954;

export interface AmuCalculation {
  protons: number;
  neutrons: number;
  electrons: number;
  massNumber: number;
  unboundMassU: number;
  boundMassU: number;
  massDefectU: number;
  bindingEnergyMeV: number;
  bindingEnergyPerNucleonMeV: number;
  massInGrams: number;
  massInGramsScientific: string;
  molarMassGPerMol: number;
  protonsMassU: number;
  neutronsMassU: number;
  electronsMassU: number;
  energyReleaseMode: 'fusion' | 'fission' | 'stable-peak';
}

/**
 * Calculates high-precision atomic mass (AMU), mass defect, and binding energy
 * using physical constants and Bethe-Weizsäcker liquid drop nuclear physics.
 */
export function calculateAmuDetails(
  protons: number,
  neutrons: number,
  electrons: number
): AmuCalculation {
  const A = protons + neutrons;
  const Z = protons;
  const N = neutrons;

  const protonsMassU = Z * PROTON_MASS_U;
  const neutronsMassU = N * NEUTRON_MASS_U;
  const electronsMassU = electrons * ELECTRON_MASS_U;
  const unboundMassU = protonsMassU + neutronsMassU + electronsMassU;

  let bindingEnergyMeV = 0;

  if (A === 0) {
    return {
      protons,
      neutrons,
      electrons,
      massNumber: 0,
      unboundMassU: 0,
      boundMassU: 0,
      massDefectU: 0,
      bindingEnergyMeV: 0,
      bindingEnergyPerNucleonMeV: 0,
      massInGrams: 0,
      massInGramsScientific: '0 g',
      molarMassGPerMol: 0,
      protonsMassU: 0,
      neutronsMassU: 0,
      electronsMassU: 0,
      energyReleaseMode: 'stable-peak',
    };
  }

  // Exact benchmark cases for light nuclides
  if (Z === 1 && N === 0) {
    // 1H (Protium)
    bindingEnergyMeV = 0.0000136; // 13.6 eV electronic
  } else if (Z === 1 && N === 1) {
    // 2H (Deuterium)
    bindingEnergyMeV = 2.224575;
  } else if (Z === 1 && N === 2) {
    // 3H (Tritium)
    bindingEnergyMeV = 8.481798;
  } else if (Z === 2 && N === 1) {
    // 3He
    bindingEnergyMeV = 7.718058;
  } else if (Z === 2 && N === 2) {
    // 4He (Alpha particle)
    bindingEnergyMeV = 28.295673;
  } else if (Z === 6 && N === 6 && electrons === 6) {
    // 12C: EXACTLY 12.000000 u by international IUPAC definition
    const unbound12C = 6 * PROTON_MASS_U + 6 * NEUTRON_MASS_U + 6 * ELECTRON_MASS_U;
    const deltaM12C = unbound12C - 12.0;
    bindingEnergyMeV = deltaM12C * AMU_TO_MEV;
  } else {
    // Bethe-Weizsäcker Semi-Empirical Mass Formula (SEMF)
    const av = 15.75; // Volume term
    const as = 17.8; // Surface term
    const ac = 0.711; // Coulomb repulsion
    const aa = 23.7; // Asymmetry term
    const ap = 11.18; // Pairing term

    let delta = 0;
    if (A % 2 === 0) {
      if (Z % 2 === 0) {
        delta = ap / Math.sqrt(A); // even-even: more tightly bound
      } else {
        delta = -ap / Math.sqrt(A); // odd-odd: less tightly bound
      }
    }

    const volume = av * A;
    const surface = as * Math.pow(A, 2 / 3);
    const coulomb = (ac * Z * (Z - 1)) / Math.max(1, Math.cbrt(A));
    const asymmetry = (aa * Math.pow(A - 2 * Z, 2)) / A;

    bindingEnergyMeV = Math.max(0, volume - surface - coulomb - asymmetry + delta);
  }

  const massDefectU = bindingEnergyMeV / AMU_TO_MEV;
  let boundMassU = Math.max(0.0005, unboundMassU - massDefectU);

  // Calibration for Carbon-12 exact definition
  if (Z === 6 && N === 6 && electrons === 6) {
    boundMassU = 12.0;
  }

  const bindingEnergyPerNucleonMeV = A > 0 ? bindingEnergyMeV / A : 0;
  const massInGrams = boundMassU * AMU_TO_GRAMS;

  // Format scientific notation e.g. "1.9926 × 10⁻²³ g"
  const exponent = Math.floor(Math.log10(massInGrams));
  const mantissa = (massInGrams / Math.pow(10, exponent)).toFixed(4);
  const superscriptExp = exponent
    .toString()
    .replace('-', '⁻')
    .split('')
    .map((c) => {
      const map: Record<string, string> = {
        '0': '⁰',
        '1': '¹',
        '2': '²',
        '3': '³',
        '4': '⁴',
        '5': '⁵',
        '6': '⁶',
        '7': '⁷',
        '8': '⁸',
        '9': '⁹',
      };
      return map[c] || c;
    })
    .join('');
  const massInGramsScientific = `${mantissa} × 10${superscriptExp} g`;

  // Nuclear stability / reaction energy pathway
  let energyReleaseMode: 'fusion' | 'fission' | 'stable-peak' = 'stable-peak';
  if (A < 56) {
    energyReleaseMode = 'fusion'; // Lighter than Iron-56: fusion releases energy
  } else if (A > 62) {
    energyReleaseMode = 'fission'; // Heavier than Nickel-62: fission releases energy
  } else {
    energyReleaseMode = 'stable-peak'; // Peak of binding energy curve
  }

  return {
    protons,
    neutrons,
    electrons,
    massNumber: A,
    unboundMassU: Math.round(unboundMassU * 1000000) / 1000000,
    boundMassU: Math.round(boundMassU * 1000000) / 1000000,
    massDefectU: Math.round(massDefectU * 1000000) / 1000000,
    bindingEnergyMeV: Math.round(bindingEnergyMeV * 1000) / 1000,
    bindingEnergyPerNucleonMeV: Math.round(bindingEnergyPerNucleonMeV * 1000) / 1000,
    massInGrams,
    massInGramsScientific,
    molarMassGPerMol: Math.round(boundMassU * 10000) / 10000,
    protonsMassU: Math.round(protonsMassU * 1000000) / 1000000,
    neutronsMassU: Math.round(neutronsMassU * 1000000) / 1000000,
    electronsMassU: Math.round(electronsMassU * 1000000) / 1000000,
    energyReleaseMode,
  };
}
