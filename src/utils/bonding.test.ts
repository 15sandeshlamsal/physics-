import test from 'node:test';
import assert from 'node:assert/strict';
import { predictBond, MOLECULE_PRESETS } from './bonding.ts';

test('Bond prediction classifies NaCl as Ionic', () => {
  // Na (Z=11, EN=0.93) and Cl (Z=17, EN=3.16) -> deltaEN = 2.23 > 1.7
  const bond = predictBond(11, 17);
  assert.equal(bond.bondType, 'ionic');
  assert.equal(bond.mechanism, 'transfer');
  assert.equal(bond.donorAtom, 'A'); // Na is donor
  assert.equal(bond.acceptorAtom, 'B'); // Cl is acceptor
  assert.ok(bond.deltaEN > 1.7);
});

test('Bond prediction classifies H2O (H + O) as Polar Covalent', () => {
  // H (Z=1, EN=2.2) and O (Z=8, EN=3.44) -> deltaEN = 1.24
  const bond = predictBond(1, 8);
  assert.equal(bond.bondType, 'polar-covalent');
  assert.equal(bond.mechanism, 'sharing');
  assert.ok(bond.deltaEN > 0.4 && bond.deltaEN <= 1.7);
});

test('Bond prediction classifies H2 (H + H) as Nonpolar Covalent', () => {
  // H + H -> deltaEN = 0.0
  const bond = predictBond(1, 1);
  assert.equal(bond.bondType, 'nonpolar-covalent');
  assert.equal(bond.mechanism, 'sharing');
  assert.equal(bond.deltaEN, 0);
});

test('Molecule presets contain valid molecular structures and geometry', () => {
  const water = MOLECULE_PRESETS.find((m) => m.id === 'h2o');
  assert.ok(water);
  assert.equal(water.geometry, 'bent');
  assert.equal(water.atoms.length, 3);
  assert.equal(water.bonds.length, 2);

  const nacl = MOLECULE_PRESETS.find((m) => m.id === 'nacl');
  assert.ok(nacl);
  assert.equal(nacl.type, 'ionic');
  assert.equal(nacl.atoms[0].charge, 1);
  assert.equal(nacl.atoms[1].charge, -1);
});
