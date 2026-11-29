import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Atom, Sparkles, Sliders, Zap, Info } from 'lucide-react';
import { MOLECULE_PRESETS, MoleculePreset, BondPrediction, predictBond } from '../utils/bonding';
import { PERIODIC_TABLE } from '../utils/chemistry';

interface BondingLabDockProps {
  currentPreset: MoleculePreset | null;
  onSelectPreset: (preset: MoleculePreset | null) => void;
  customBond: BondPrediction | null;
  onUpdateCustomBond: (bond: BondPrediction | null) => void;
  atomANumber: number;
  atomBNumber: number;
  onSelectAtomA: (num: number) => void;
  onSelectAtomB: (num: number) => void;
  bondDistanceScale: number;
  onSetBondDistanceScale: (dist: number) => void;
  showElectronCloud: boolean;
  onToggleElectronCloud: () => void;
  showCharges: boolean;
  onToggleCharges: () => void;
}

export const BondingLabDock: React.FC<BondingLabDockProps> = ({
  currentPreset,
  onSelectPreset,
  customBond,
  onUpdateCustomBond,
  atomANumber,
  atomBNumber,
  onSelectAtomA,
  onSelectAtomB,
  bondDistanceScale,
  onSetBondDistanceScale,
  showElectronCloud,
  onToggleElectronCloud,
  showCharges,
  onToggleCharges,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [tab, setTab] = useState<'presets' | 'custom' | 'theory'>('presets');

  const activeBondType = currentPreset
    ? currentPreset.type === 'ionic'
      ? 'ionic'
      : currentPreset.bonds[0]?.type || 'polar-covalent'
    : customBond?.bondType || 'polar-covalent';

  const bondTypeBadgeClass =
    activeBondType === 'ionic'
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      : activeBondType === 'polar-covalent'
      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-full max-w-4xl px-3 sm:px-4 transition-all duration-300 pointer-events-auto ${
        isCollapsed ? 'translate-y-[calc(100%-46px)]' : 'translate-y-0'
      }`}
    >
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => {
                setTab('presets');
                if (!currentPreset) onSelectPreset(MOLECULE_PRESETS[3]); // default H2O
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                tab === 'presets'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preset Molecules</span>
            </button>

            <button
              onClick={() => {
                setTab('custom');
                onSelectPreset(null);
                onUpdateCustomBond(predictBond(atomANumber, atomBNumber));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                tab === 'custom'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Atom className="w-3.5 h-3.5" />
              <span>Custom 2-Atom Pair</span>
            </button>

            <button
              onClick={() => setTab('theory')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                tab === 'theory'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Bonding Guide</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${bondTypeBadgeClass} capitalize hidden sm:inline-block`}>
              {activeBondType.replace('-', ' ')}
            </span>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              aria-label={isCollapsed ? 'Show Bonding Controls' : 'Hide Bonding Controls'}
            >
              {isCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Show</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tab 1: Preset Molecules */}
        {tab === 'presets' && (
          <div className="p-4 flex flex-col gap-3">
            {/* Presets Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-1.5">
              {MOLECULE_PRESETS.map((m) => {
                const isSelected = currentPreset?.id === m.id;
                const isIonic = m.type === 'ionic';
                return (
                  <button
                    key={m.id}
                    onClick={() => onSelectPreset(m)}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg'
                        : isIonic
                        ? 'bg-amber-950/30 border-amber-500/30 text-amber-200 hover:bg-amber-900/40'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm font-bold font-mono">{m.formula}</span>
                    <span className="text-[10px] text-slate-400 truncate max-w-full mt-0.5">
                      {m.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Molecule Info & Distance Slider */}
            {currentPreset && (
              <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-100 text-sm">
                      {currentPreset.name} ({currentPreset.formula})
                    </span>
                    <span className="text-slate-400 font-mono">
                      Geometry: {currentPreset.geometry} {currentPreset.angleLabel ? `(${currentPreset.angleLabel})` : ''}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {currentPreset.description}
                  </p>
                </div>

                <div className="w-full sm:w-56 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                    <span>Bond Distance:</span>
                    <span className="font-mono text-cyan-400">{bondDistanceScale.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.7"
                    max="1.6"
                    step="0.05"
                    value={bondDistanceScale}
                    onChange={(e) => onSetBondDistanceScale(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Custom 2-Atom Pairing */}
        {tab === 'custom' && (
          <div className="p-4 flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Atom A Picker */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
                <span className="text-xs font-semibold text-cyan-400 flex items-center justify-between">
                  <span>First Atom (Atom A)</span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    EN = {customBond?.electronegativityA ?? '—'}
                  </span>
                </span>
                <select
                  value={atomANumber}
                  onChange={(e) => {
                    const num = parseInt(e.target.value, 10);
                    onSelectAtomA(num);
                    onUpdateCustomBond(predictBond(num, atomBNumber));
                  }}
                  className="bg-slate-900 border border-slate-700 text-slate-100 rounded-lg p-2 text-xs focus:outline-none focus:border-cyan-400"
                >
                  {PERIODIC_TABLE.map((e) => (
                    <option key={e.number} value={e.number}>
                      {e.number}. {e.name} ({e.symbol}) — EN: {e.electronegativity ?? '—'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Atom B Picker */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
                <span className="text-xs font-semibold text-purple-400 flex items-center justify-between">
                  <span>Second Atom (Atom B)</span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    EN = {customBond?.electronegativityB ?? '—'}
                  </span>
                </span>
                <select
                  value={atomBNumber}
                  onChange={(e) => {
                    const num = parseInt(e.target.value, 10);
                    onSelectAtomB(num);
                    onUpdateCustomBond(predictBond(atomANumber, num));
                  }}
                  className="bg-slate-900 border border-slate-700 text-slate-100 rounded-lg p-2 text-xs focus:outline-none focus:border-purple-400"
                >
                  {PERIODIC_TABLE.map((e) => (
                    <option key={e.number} value={e.number}>
                      {e.number}. {e.name} ({e.symbol}) — EN: {e.electronegativity ?? '—'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bond Prediction Analysis */}
            {customBond && (
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 text-sm">
                      {customBond.atomA.symbol} + {customBond.atomB.symbol} Bond Prediction:
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${bondTypeBadgeClass}`}>
                      {customBond.bondTypeLabel}
                    </span>
                  </div>
                  <div className="font-mono text-cyan-300">
                    ΔEN = |{customBond.electronegativityA} - {customBond.electronegativityB}| = {customBond.deltaEN.toFixed(2)}
                  </div>
                </div>

                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {customBond.description}
                </p>

                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                  <span>Mechanism: <strong className="text-slate-200 capitalize">{customBond.mechanism} of valence electrons</strong></span>
                  {customBond.donorAtom && (
                    <span className="text-amber-300">
                      Donor: {customBond.donorAtom === 'A' ? customBond.atomA.name : customBond.atomB.name} (cation) → Acceptor: {customBond.acceptorAtom === 'A' ? customBond.atomA.name : customBond.atomB.name} (anion)
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Chemical Bonding Theory */}
        {tab === 'theory' && (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-950/70 p-3 rounded-xl border border-cyan-500/30">
              <h4 className="font-bold text-cyan-400 mb-1">Nonpolar Covalent (ΔEN ≤ 0.4)</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Electrons are shared virtually equally between identical or near-identical atoms (e.g. H₂, O₂, N₂, CH₄). No significant charge separation.
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-indigo-500/30">
              <h4 className="font-bold text-indigo-400 mb-1">Polar Covalent (0.4 &lt; ΔEN ≤ 1.7)</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                The more electronegative atom pulls the shared bonding electrons closer, creating partial negative (δ⁻) and partial positive (δ⁺) dipole charges (e.g. H₂O, HCl).
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-amber-500/30">
              <h4 className="font-bold text-amber-400 mb-1">Ionic Bond (ΔEN &gt; 1.7)</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Complete valence electron transfer from metal to nonmetal, producing positive cations and negative anions bound by Coulombic electrostatic forces (e.g. NaCl, MgO).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
