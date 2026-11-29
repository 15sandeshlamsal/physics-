import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateElectronConfiguration,
  calculateElectronShells,
  generateOrbitalDiagram,
  getChargeInfo,
  getElement,
  getIsotopeInfo,
  calculateAmuDetails,
  AUFBAU_ORDER,
} from './chemistry.ts';

test('Aufbau filling reproduces known ground state configurations', () => {
  // Hydrogen (1)
  const h = calculateElectronConfiguration(1);
  assert.equal(h.fullConfig, '1s¹');

  // Helium (2)
  const he = calculateElectronConfiguration(2);
  assert.equal(he.fullConfig, '1s²');

  // Carbon (6)
  const c = calculateElectronConfiguration(6);
  assert.equal(c.fullConfig, '1s² 2s² 2p²');

  // Neon (10)
  const ne = calculateElectronConfiguration(10);
  assert.equal(ne.fullConfig, '1s² 2s² 2p⁶');

  // Sodium (11)
  const na = calculateElectronConfiguration(11);
  assert.equal(na.fullConfig, '1s² 2s² 2p⁶ 3s¹');
  assert.equal(na.condensedConfig, '[Ne] 3s¹');

  // Argon (18)
  const ar = calculateElectronConfiguration(18);
  assert.equal(ar.condensedConfig, '[Ne] 3s² 3p⁶');
});

test('Shell distributions follow principal quantum number n', () => {
  // Carbon (6 e-) -> Shell 1: 2, Shell 2: 4
  assert.deepEqual(calculateElectronShells(6), [2, 4]);

  // Neon (10 e-) -> Shell 1: 2, Shell 2: 8
  assert.deepEqual(calculateElectronShells(10), [2, 8]);

  // Potassium (19 e-) -> Shell 1: 2, Shell 2: 8, Shell 3: 8, Shell 4: 1
  assert.deepEqual(calculateElectronShells(19), [2, 8, 8, 1]);

  // Iron (26 e-) -> 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶ -> K=2, L=8, M=14, N=2
  assert.deepEqual(calculateElectronShells(26), [2, 8, 14, 2]);
});

test('Net charge calculations correctly identify cations, anions, and neutral states', () => {
  // Neutral Carbon
  const neutralC = getChargeInfo(6, 6);
  assert.equal(neutralC.netCharge, 0);
  assert.equal(neutralC.ionType, 'neutral');

  // Sodium cation Na+ (11 protons, 10 electrons)
  const sodiumCation = getChargeInfo(11, 10);
  assert.equal(sodiumCation.netCharge, 1);
  assert.equal(sodiumCation.chargeFormatted, '+1');
  assert.equal(sodiumCation.ionType, 'cation');

  // Chlorine anion Cl- (17 protons, 18 electrons)
  const chloride = getChargeInfo(17, 18);
  assert.equal(chloride.netCharge, -1);
  assert.equal(chloride.chargeFormatted, '-1');
  assert.equal(chloride.ionType, 'anion');

  // Oxide anion O2- (8 protons, 10 electrons)
  const oxide = getChargeInfo(8, 10);
  assert.equal(oxide.netCharge, -2);
  assert.equal(oxide.chargeFormatted, '-2');
  assert.equal(oxide.ionType, 'anion');
});

test('Hund rule orbital diagram populates degenerate orbitals with parallel spins first', () => {
  // Carbon (6 e-): 1s filled (2), 2s filled (2), 2p has 2 electrons in separate orbitals with spin +1
  const diagram6 = generateOrbitalDiagram(6);
  const pOrbitals = diagram6.filter((d) => d.name.startsWith('2p'));
  assert.equal(pOrbitals.length, 3); // 2px, 2py, 2pz
  assert.equal(pOrbitals[0].electrons.length, 1);
  assert.equal(pOrbitals[0].electrons[0].spin, 1); // spin up
  assert.equal(pOrbitals[1].electrons.length, 1);
  assert.equal(pOrbitals[1].electrons[0].spin, 1); // spin up
  assert.equal(pOrbitals[2].electrons.length, 0); // empty until Nitrogen

  // Nitrogen (7 e-): all 3 2p orbitals have 1 spin up electron
  const diagram7 = generateOrbitalDiagram(7);
  const p7 = diagram7.filter((d) => d.name.startsWith('2p'));
  assert.equal(p7[0].electrons.length, 1);
  assert.equal(p7[1].electrons.length, 1);
  assert.equal(p7[2].electrons.length, 1);

  // Oxygen (8 e-): 2px pairs with spin -1
  const diagram8 = generateOrbitalDiagram(8);
  const p8 = diagram8.filter((d) => d.name.startsWith('2p'));
  assert.equal(p8[0].electrons.length, 2);
  assert.equal(p8[0].electrons[0].spin, 1);
  assert.equal(p8[0].electrons[1].spin, -1);
  assert.equal(p8[1].electrons.length, 1);
  assert.equal(p8[2].electrons.length, 1);
});

test('Isotope stability identifies stable Carbon-12 and radioactive Carbon-14', () => {
  const c12 = getIsotopeInfo(6, 6);
  assert.equal(c12.massNumber, 12);
  assert.equal(c12.isStable, true);

  const c14 = getIsotopeInfo(6, 8);
  assert.equal(c14.massNumber, 14);
  assert.equal(c14.isStable, false);
  assert.match(c14.stabilityLabel, /Radioactive/);
});

test('Element lookup returns valid data for Hydrogen and Gold', () => {
  const h = getElement(1);
  assert.equal(h.symbol, 'H');
  assert.equal(h.name, 'Hydrogen');

  const au = getElement(79);
  assert.equal(au.symbol, 'Au');
  assert.equal(au.name, 'Gold');
});

test('AMU calculation calculates exact Carbon-12 definition, mass defect, and binding energy', () => {
  // Carbon-12 definition: 6 protons, 6 neutrons, 6 electrons = exactly 12.000000 u
  const c12Amu = calculateAmuDetails(6, 6, 6);
  assert.equal(c12Amu.boundMassU, 12);
  assert.equal(c12Amu.massNumber, 12);
  assert.ok(c12Amu.massDefectU > 0.09 && c12Amu.massDefectU < 0.11);
  assert.ok(c12Amu.bindingEnergyMeV > 90 && c12Amu.bindingEnergyMeV < 95);
  assert.match(c12Amu.massInGramsScientific, /× 10⁻²³ g/);

  // Helium-4 (Alpha particle)
  const he4Amu = calculateAmuDetails(2, 2, 2);
  assert.ok(he4Amu.boundMassU > 4.0 && he4Amu.boundMassU < 4.01);
  assert.ok(he4Amu.bindingEnergyPerNucleonMeV > 7.0); // tightly bound alpha
  assert.equal(he4Amu.energyReleaseMode, 'fusion'); // light nucleus
});

