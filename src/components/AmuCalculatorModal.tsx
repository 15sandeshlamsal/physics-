import React from 'react';
import { X, Scale, Zap, Atom, HelpCircle, ArrowRight, ShieldCheck, Flame } from 'lucide-react';
import { AmuCalculation } from '../utils/chemistry';

interface AmuCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  amuData: AmuCalculation;
  elementName: string;
  symbol: string;
  onUpdateParticles: (p: number, n: number, e: number) => void;
}

export const AmuCalculatorModal: React.FC<AmuCalculatorModalProps> = ({
  isOpen,
  onClose,
  amuData,
  elementName,
  symbol,
  onUpdateParticles,
}) => {
  if (!isOpen) return null;

  const {
    protons,
    neutrons,
    electrons,
    massNumber,
    unboundMassU,
    boundMassU,
    massDefectU,
    bindingEnergyMeV,
    bindingEnergyPerNucleonMeV,
    massInGramsScientific,
    molarMassGPerMol,
    protonsMassU,
    neutronsMassU,
    electronsMassU,
    energyReleaseMode,
  } = amuData;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Atomic Mass Unit (AMU) & Nuclear Mass Defect Calculator"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Atomic Mass (AMU) &amp; Binding Energy Calculator
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                  {elementName} ({symbol})
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Calculates high-precision atomic mass units (u), mass defect (Δm), and nuclear binding energy (E=mc²).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close AMU Calculator Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Stepper Bar */}
        <div className="px-5 py-2.5 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-300">Composition:</span>
            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              <span className="text-red-400 font-mono">Z={protons} p⁺</span>
              <span className="text-slate-600">|</span>
              <span className="text-sky-400 font-mono">N={neutrons} n⁰</span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-400 font-mono">{electrons} e⁻</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onUpdateParticles(protons, Math.max(0, neutrons - 1), electrons)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700"
              title="Remove 1 neutron (different isotope)"
            >
              - 1 Neutron
            </button>
            <button
              onClick={() => onUpdateParticles(protons, neutrons + 1, electrons)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700"
              title="Add 1 neutron (different isotope)"
            >
              + 1 Neutron
            </button>
            <button
              onClick={() => onUpdateParticles(protons, neutrons, Math.max(0, electrons - 1))}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700"
              title="Remove electron (cation)"
            >
              - 1 Electron
            </button>
            <button
              onClick={() => onUpdateParticles(protons, neutrons, electrons + 1)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono border border-slate-700"
              title="Add electron (anion)"
            >
              + 1 Electron
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4 text-xs">
          {/* Main Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {/* Bound Atomic Mass */}
            <div className="bg-slate-950/80 border border-cyan-500/40 rounded-xl p-3.5 flex flex-col justify-between shadow-lg">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                Actual Atomic Mass
              </span>
              <div className="my-1.5">
                <span className="text-xl font-bold font-mono text-cyan-300">
                  {boundMassU.toFixed(6)}
                </span>
                <span className="text-xs text-cyan-400 font-mono ml-1">u (amu)</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {molarMassGPerMol.toFixed(4)} g/mol
              </span>
            </div>

            {/* Mass in Grams */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                Mass in Grams
              </span>
              <div className="my-1.5">
                <span className="text-sm font-bold font-mono text-slate-100">
                  {massInGramsScientific}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                1 u = 1.66054 × 10⁻²⁴ g
              </span>
            </div>

            {/* Mass Defect (Delta m) */}
            <div className="bg-slate-950/80 border border-purple-500/40 rounded-xl p-3.5 flex flex-col justify-between">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                Mass Defect (Δm)
              </span>
              <div className="my-1.5">
                <span className="text-xl font-bold font-mono text-purple-300">
                  {massDefectU.toFixed(6)}
                </span>
                <span className="text-xs text-purple-400 font-mono ml-1">u</span>
              </div>
              <span className="text-[10px] text-slate-500">
                Mass converted into nuclear binding
              </span>
            </div>

            {/* Binding Energy */}
            <div className="bg-slate-950/80 border border-emerald-500/40 rounded-xl p-3.5 flex flex-col justify-between">
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
                Binding Energy (E=mc²)
              </span>
              <div className="my-1.5">
                <span className="text-xl font-bold font-mono text-emerald-300">
                  {bindingEnergyMeV.toFixed(3)}
                </span>
                <span className="text-xs text-emerald-400 font-mono ml-1">MeV</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">
                {bindingEnergyPerNucleonMeV.toFixed(3)} MeV/nucleon
              </span>
            </div>
          </div>

          {/* Mass Defect Breakdown Equation Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <h3 className="font-bold text-slate-200 flex items-center justify-between text-sm">
              <span>Constituent Particle Mass Breakdown vs. Actual Bound Mass</span>
              <span className="text-xs font-mono text-slate-400">Einstein: E = Δm · c²</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 font-mono text-xs">
              <div className="bg-slate-900 p-2.5 rounded-lg border border-red-500/20">
                <div className="text-[10px] text-red-400 uppercase font-semibold">Protons Mass ({protons} × m_p)</div>
                <div className="text-slate-100 font-bold mt-1">{protonsMassU.toFixed(6)} u</div>
                <div className="text-[10px] text-slate-500">m_p = 1.007276 u</div>
              </div>

              <div className="bg-slate-900 p-2.5 rounded-lg border border-sky-500/20">
                <div className="text-[10px] text-sky-400 uppercase font-semibold">Neutrons Mass ({neutrons} × m_n)</div>
                <div className="text-slate-100 font-bold mt-1">{neutronsMassU.toFixed(6)} u</div>
                <div className="text-[10px] text-slate-500">m_n = 1.008665 u</div>
              </div>

              <div className="bg-slate-900 p-2.5 rounded-lg border border-cyan-500/20">
                <div className="text-[10px] text-cyan-400 uppercase font-semibold">Electrons Mass ({electrons} × m_e)</div>
                <div className="text-slate-100 font-bold mt-1">{electronsMassU.toFixed(6)} u</div>
                <div className="text-[10px] text-slate-500">m_e = 0.000549 u</div>
              </div>
            </div>

            {/* Sum equation comparison */}
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs">
              <div>
                <span className="text-slate-400">Sum of Free Particles: </span>
                <span className="text-slate-200 font-bold">{unboundMassU.toFixed(6)} u</span>
              </div>
              <div className="text-slate-500 text-sm font-bold">-</div>
              <div>
                <span className="text-slate-400">Actual Bound Atom: </span>
                <span className="text-cyan-300 font-bold">{boundMassU.toFixed(6)} u</span>
              </div>
              <div className="text-slate-500 text-sm font-bold">=</div>
              <div className="bg-purple-950/40 border border-purple-500/30 px-2.5 py-1 rounded">
                <span className="text-purple-300 font-bold">Δm = {massDefectU.toFixed(6)} u</span>
              </div>
            </div>
          </div>

          {/* Nuclear Energy Pathway Card (Fusion vs Fission) */}
          <div className="p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs bg-slate-950/60 border-slate-800">
            <div className="flex items-center gap-2.5">
              {energyReleaseMode === 'fusion' ? (
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <Flame className="w-4 h-4" />
                </div>
              ) : energyReleaseMode === 'fission' ? (
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <Zap className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              )}

              <div>
                <span className="font-bold text-slate-100">
                  {energyReleaseMode === 'fusion'
                    ? 'Nuclear Fusion Pathway (Light Nucleus, A < 56)'
                    : energyReleaseMode === 'fission'
                    ? 'Nuclear Fission Pathway (Heavy Nucleus, A > 62)'
                    : 'Iron/Nickel Peak (Maximum Nuclear Stability, A ≈ 56-62)'}
                </span>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  {energyReleaseMode === 'fusion'
                    ? `Fusing ${elementName} with other light nuclei releases energy because binding energy per nucleon increases toward Iron-56.`
                    : energyReleaseMode === 'fission'
                    ? `Splitting this heavy nucleus releases energy because daughter fragments move closer to the Iron-56 stability peak.`
                    : `${elementName} sits at the pinnacle of the nuclear binding energy curve; neither fusion nor fission releases net energy.`}
                </p>
              </div>
            </div>

            <span className="font-mono text-slate-300 text-xs whitespace-nowrap bg-slate-900 px-2 py-1 rounded border border-slate-800">
              B/A = {bindingEnergyPerNucleonMeV.toFixed(3)} MeV
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span>Carbon-12 is the international standard: 1 u ≡ 1/12 mass of a bound ¹²C atom.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
