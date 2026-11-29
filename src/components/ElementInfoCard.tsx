import { ElementData } from '../types/chemistry';
import { Sparkles, ShieldCheck, AlertTriangle, Layers, Scale } from 'lucide-react';
import { AmuCalculation } from '../utils/chemistry';

interface ElementInfoCardProps {
  element: ElementData;
  protons: number;
  neutrons: number;
  electrons: number;
  chargeInfo: {
    netCharge: number;
    chargeFormatted: string;
    ionType: 'neutral' | 'cation' | 'anion';
    ionLabel: string;
  };
  isotopeInfo: {
    massNumber: number;
    isStable: boolean;
    stabilityLabel: string;
    nzRatio: number;
    decayMode?: string;
  };
  electronConfig: {
    fullConfig: string;
    condensedConfig: string;
  };
  amuData: AmuCalculation;
  onOpenPeriodicTable: () => void;
  onOpenOrbitalDiagram: () => void;
  onOpenAmuCalculator: () => void;
}

export const ElementInfoCard: React.FC<ElementInfoCardProps> = ({
  element,
  protons,
  neutrons,
  electrons,
  chargeInfo,
  isotopeInfo,
  electronConfig,
  amuData,
  onOpenPeriodicTable,
  onOpenOrbitalDiagram,
  onOpenAmuCalculator,
}) => {
  const isNeutral = chargeInfo.ionType === 'neutral';
  const categoryColorMap: Record<string, string> = {
    'alkali-metal': 'text-amber-400 border-amber-500/40 bg-amber-500/10',
    'alkaline-earth': 'text-yellow-300 border-yellow-500/40 bg-yellow-500/10',
    'transition-metal': 'text-blue-400 border-blue-500/40 bg-blue-500/10',
    'post-transition': 'text-teal-400 border-teal-500/40 bg-teal-500/10',
    'metalloid': 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
    'reactive-nonmetal': 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
    'noble-gas': 'text-purple-400 border-purple-500/40 bg-purple-500/10',
    'lanthanide': 'text-pink-400 border-pink-500/40 bg-pink-500/10',
    'actinide': 'text-rose-400 border-rose-500/40 bg-rose-500/10',
  };

  const badgeStyle = categoryColorMap[element.category] || 'text-slate-300 border-slate-700 bg-slate-800/60';

  return (
    <div className="absolute top-4 left-4 z-20 pointer-events-auto flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-md">
      {/* Primary Spec Badge */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 shadow-2xl backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Element Symbol Box */}
            <button
              onClick={onOpenPeriodicTable}
              className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 transition-colors shadow-inner group relative"
              title="Click to open full Periodic Table"
              aria-label={`Open Periodic Table, currently ${element.name}`}
            >
              <span className="text-xs font-mono text-slate-400 absolute top-1 left-2">
                {protons}
              </span>
              <span className="text-xl font-bold font-mono tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                {element.symbol}
              </span>
              <span className="text-[10px] text-slate-400 font-mono absolute bottom-1">
                {isotopeInfo.massNumber}
              </span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-100 tracking-tight">
                  {element.name}
                </h1>
                {/* Charge Pill */}
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                    isNeutral
                      ? 'bg-slate-800 text-slate-300 border-slate-700'
                      : chargeInfo.netCharge > 0
                      ? 'bg-red-500/20 text-red-300 border-red-500/40'
                      : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  }`}
                >
                  {chargeInfo.chargeFormatted === '0' ? 'Neutral' : `${element.symbol}${chargeInfo.chargeFormatted}`}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${badgeStyle} capitalize`}>
                  {element.category.replace('-', ' ')}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Z = {protons} | A = {isotopeInfo.massNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Buttons */}
          <div className="flex flex-col gap-1.5">
            <button
              onClick={onOpenAmuCalculator}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-amber-300 hover:text-amber-200 transition-colors flex items-center gap-1.5"
              aria-label="Atomic Mass Unit (AMU) Calculator"
              title="Open Atomic Mass & Binding Energy Calculator"
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>AMU</span>
            </button>
            <button
              onClick={onOpenPeriodicTable}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5"
              aria-label="Periodic Table"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={onOpenOrbitalDiagram}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1.5"
              aria-label="Orbital Energy Diagram"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Orbitals</span>
            </button>
          </div>
        </div>

        {/* Calculated AMU Mass Bar */}
        <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-300">Exact AMU:</span>
            <span className="font-mono font-bold text-amber-300">
              {amuData.boundMassU.toFixed(4)} u
            </span>
          </div>
          <button
            onClick={onOpenAmuCalculator}
            className="text-[11px] text-cyan-400 hover:underline font-mono"
            title="View mass defect and binding energy breakdown"
          >
            Δm: {amuData.massDefectU.toFixed(4)} u →
          </button>
        </div>

        {/* Electron Configuration Bar */}
        <div className="mt-2 pt-2 border-t border-slate-800/60 flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Electron Config:</span>
            <span className="font-mono text-cyan-300 tracking-wider">
              {electronConfig.condensedConfig || electronConfig.fullConfig}
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-400 truncate" title={electronConfig.fullConfig}>
            {electronConfig.fullConfig}
          </div>
        </div>

        {/* Subatomic Particle Balance Bar */}
        <div className="mt-2 grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/60 text-center">
          <div className="bg-slate-800/50 rounded-lg p-1.5 border border-red-500/20">
            <div className="text-[10px] text-red-400 uppercase font-semibold">Protons (p⁺)</div>
            <div className="text-sm font-bold text-red-300 font-mono">{protons}</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-1.5 border border-sky-500/20">
            <div className="text-[10px] text-sky-400 uppercase font-semibold">Neutrons (n⁰)</div>
            <div className="text-sm font-bold text-sky-300 font-mono">{neutrons}</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-1.5 border border-cyan-500/20">
            <div className="text-[10px] text-cyan-400 uppercase font-semibold">Electrons (e⁻)</div>
            <div className="text-sm font-bold text-cyan-300 font-mono">{electrons}</div>
          </div>
        </div>

        {/* Isotope & Stability notice */}
        <div className="mt-2.5 flex items-center gap-1.5 text-xs">
          {isotopeInfo.isStable ? (
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isotopeInfo.stabilityLabel} (N/Z = {isotopeInfo.nzRatio.toFixed(2)})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-amber-400">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isotopeInfo.stabilityLabel} {isotopeInfo.decayMode ? `• ${isotopeInfo.decayMode}` : ''}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
