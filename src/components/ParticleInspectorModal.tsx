import React from 'react';
import { X, Atom, Zap, Shield, Sparkles } from 'lucide-react';
import { SelectedParticle } from '../types/chemistry';

interface ParticleInspectorModalProps {
  particle: SelectedParticle | null;
  onClose: () => void;
  onRemoveElectron?: () => void;
}

export const ParticleInspectorModal: React.FC<ParticleInspectorModalProps> = ({
  particle,
  onClose,
  onRemoveElectron,
}) => {
  if (!particle) return null;

  const isElectron = particle.type === 'electron';
  const isProton = particle.type === 'proton';
  const isNeutron = particle.type === 'neutron';

  return (
    <div
      className="fixed top-20 right-4 z-40 max-w-sm w-full bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl p-4 backdrop-blur-xl animate-in fade-in slide-in-from-right-4 duration-200 pointer-events-auto"
      role="region"
      aria-label="Particle Inspector"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          {isElectron && <Sparkles className="w-4 h-4 text-cyan-400" />}
          {isProton && <Zap className="w-4 h-4 text-red-400" />}
          {isNeutron && <Shield className="w-4 h-4 text-sky-400" />}
          <h3 className="text-sm font-bold text-slate-100 capitalize">
            {particle.type} Inspector
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Close Inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="py-3 flex flex-col gap-2.5 text-xs">
        <p className="text-slate-300 leading-relaxed">
          {particle.details}
        </p>

        {isElectron && particle.quantumNumbers && (
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider">
              Exact Quantum Numbers:
            </span>
            <div className="grid grid-cols-2 gap-2 text-slate-300 font-mono">
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-400 font-sans">Principal (n): </span>
                <span className="font-bold text-cyan-300">{particle.quantumNumbers.n}</span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-400 font-sans">Azimuthal (l): </span>
                <span className="font-bold text-cyan-300">{particle.quantumNumbers.l}</span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-400 font-sans">Magnetic (mₗ): </span>
                <span className="font-bold text-cyan-300">{particle.quantumNumbers.ml}</span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="text-slate-400 font-sans">Spin (mₛ): </span>
                <span className="font-bold text-cyan-300">
                  {particle.quantumNumbers.ms > 0 ? '+½ (↑)' : '-½ (↓)'}
                </span>
              </div>
            </div>
          </div>
        )}

        {isProton && (
          <div className="bg-slate-950/70 border border-red-500/30 rounded-xl p-3 text-slate-300 flex flex-col gap-1.5 font-mono text-[11px]">
            <div>Charge: <span className="text-red-400 font-bold">+1e</span> (+1.602 × 10⁻¹⁹ C)</div>
            <div>Quark structure: <span className="text-red-400 font-bold">uud</span> (Up, Up, Down)</div>
            <div>Rest mass: <span className="text-slate-200">938.272 MeV/c²</span></div>
            <div>Role: Defines atomic element identity (Z)</div>
          </div>
        )}

        {isNeutron && (
          <div className="bg-slate-950/70 border border-sky-500/30 rounded-xl p-3 text-slate-300 flex flex-col gap-1.5 font-mono text-[11px]">
            <div>Charge: <span className="text-sky-400 font-bold">0e</span> (Electrically Neutral)</div>
            <div>Quark structure: <span className="text-sky-400 font-bold">udd</span> (Up, Down, Down)</div>
            <div>Rest mass: <span className="text-slate-200">939.565 MeV/c²</span></div>
            <div>Role: Provides strong nuclear binding to overcome proton-proton Coulomb repulsion</div>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
        <span className="text-[10px] text-slate-500">ID: {particle.id}</span>
        {isElectron && onRemoveElectron && (
          <button
            onClick={() => {
              onRemoveElectron();
              onClose();
            }}
            className="px-2.5 py-1 text-xs font-medium text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg border border-red-500/30 transition-colors"
          >
            Ionize / Remove this e⁻
          </button>
        )}
      </div>
    </div>
  );
};
