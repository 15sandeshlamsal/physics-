import React from 'react';
import { X, ArrowUp, ArrowDown, HelpCircle, Plus, Minus } from 'lucide-react';
import { generateOrbitalDiagram, calculateElectronConfiguration } from '../utils/chemistry';

interface OrbitalDiagramModalProps {
  isOpen: boolean;
  onClose: () => void;
  electrons: number;
  onUpdateElectrons: (electrons: number) => void;
}

export const OrbitalDiagramModal: React.FC<OrbitalDiagramModalProps> = ({
  isOpen,
  onClose,
  electrons,
  onUpdateElectrons,
}) => {
  if (!isOpen) return null;

  const diagram = generateOrbitalDiagram(electrons);
  const config = calculateElectronConfiguration(electrons);

  // Group diagram items by subshell (e.g. "1s", "2s", "2p", "3s", "3p", "4s", "3d")
  const subshellGroups = new Map<string, typeof diagram>();
  diagram.forEach((orbital) => {
    // extract base subshell e.g. "2p_x" -> "2p"
    const base = orbital.name.split('_')[0];
    if (!subshellGroups.has(base)) {
      subshellGroups.set(base, []);
    }
    subshellGroups.get(base)!.push(orbital);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Electron Orbital Energy Diagram"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>Orbital Energy &amp; Electron Spin Diagram</span>
              <span className="text-xs font-mono text-cyan-400 font-normal">
                {electrons} {electrons === 1 ? 'Electron' : 'Electrons'}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Visualizes Hund’s Rule, Pauli Exclusion, and the Aufbau Principle.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close Orbital Diagram Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Controls Bar */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-300">Test Step-by-Step Filling:</span>
            <button
              onClick={() => onUpdateElectrons(Math.max(0, electrons - 1))}
              disabled={electrons <= 0}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 text-xs font-bold flex items-center gap-1 transition-colors"
              aria-label="Remove 1 electron"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>Remove e⁻</span>
            </button>
            <button
              onClick={() => onUpdateElectrons(electrons + 1)}
              className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1 transition-colors"
              aria-label="Add 1 electron"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add e⁻</span>
            </button>
          </div>

          <div className="text-xs font-mono text-slate-300">
            <span className="text-slate-500 mr-1.5">Notation:</span>
            <span className="text-cyan-300 font-semibold">{config.fullConfig || '0 electrons'}</span>
          </div>
        </div>

        {/* Main Diagram Area */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {/* Subshell Energy Rows */}
          <div className="flex flex-col gap-3">
            {Array.from(subshellGroups.entries()).map(([subshellName, orbitals]) => {
              const totalInSubshell = orbitals.reduce((acc, o) => acc + o.electrons.length, 0);
              const maxInSubshell = orbitals.length * 2;
              const isFull = totalInSubshell === maxInSubshell;

              return (
                <div
                  key={subshellName}
                  className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-[80px]">
                    <span className="text-sm font-bold font-mono text-cyan-300">
                      {subshellName}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isFull ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {totalInSubshell}/{maxInSubshell}
                    </span>
                  </div>

                  {/* Orbital Boxes for this subshell */}
                  <div className="flex flex-wrap items-center gap-2">
                    {orbitals.map((orb) => (
                      <div
                        key={orb.name}
                        className="flex flex-col items-center gap-1"
                      >
                        <div
                          className={`w-12 h-14 rounded-lg border flex items-center justify-center gap-1 transition-all ${
                            orb.electrons.length === 2
                              ? 'bg-slate-800/80 border-cyan-500/50 shadow-sm'
                              : orb.electrons.length === 1
                              ? 'bg-slate-800/50 border-cyan-500/30'
                              : 'bg-slate-900/60 border-slate-800'
                          }`}
                        >
                          {orb.electrons.map((e, eIdx) => (
                            <span
                              key={e.id}
                              className={`flex flex-col items-center ${
                                e.spin === 1 ? 'text-cyan-400' : 'text-amber-400'
                              }`}
                              title={`Electron spin: ${e.spin === 1 ? '+1/2 (Up)' : '-1/2 (Down)'}`}
                            >
                              {e.spin === 1 ? (
                                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                              ) : (
                                <ArrowDown className="w-4 h-4 stroke-[2.5]" />
                              )}
                            </span>
                          ))}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {orb.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Educational Rules Summary */}
          <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-800 text-xs">
            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <h4 className="font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>1. Aufbau Principle</span>
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Electrons fill the lowest available energy orbital first (1s → 2s → 2p → 3s → 3p → 4s → 3d...) before occupying higher energy levels.
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <h4 className="font-semibold text-purple-300 mb-1 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>2. Pauli Exclusion</span>
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                No two electrons can share all four quantum numbers. Each orbital box holds at most 2 electrons with opposite spins (+½ ↑ and -½ ↓).
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <h4 className="font-semibold text-emerald-300 mb-1 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>3. Hund’s Rule</span>
              </h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Every orbital in a subshell (like 2p_x, 2p_y, 2p_z) is singly occupied with parallel spin (↑) before any orbital receives a second electron (↓).
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span>Click outside or Close to return to 3D model</span>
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
