import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Play, Pause, Compass, Zap, Sliders, Eye, BookOpen, Camera, Check } from 'lucide-react';
import { ShellInfo } from '../types/chemistry';

interface ControlDockProps {
  protons: number;
  neutrons: number;
  electrons: number;
  onUpdateParticles: (p: number, n: number, e: number) => void;
  mode: 'bohr' | 'quantum' | 'hybrid';
  onSetMode: (m: 'bohr' | 'quantum' | 'hybrid') => void;
  speed: number;
  onSetSpeed: (s: number) => void;
  shellSpacing: number;
  onSetShellSpacing: (sp: number) => void;
  shellInfos: ShellInfo[];
  customShells?: number[];
  onSetCustomShells: (shells: number[] | undefined) => void;
  onApplyCameraPreset: (preset: 'perspective' | 'top' | 'nucleus' | 'valence') => void;
  onCapturePng?: () => Promise<{ width: number; height: number } | null>;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  protons,
  neutrons,
  electrons,
  onUpdateParticles,
  mode,
  onSetMode,
  speed,
  onSetSpeed,
  shellSpacing,
  onSetShellSpacing,
  shellInfos,
  customShells,
  onSetCustomShells,
  onApplyCameraPreset,
  onCapturePng,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'particles' | 'shells' | 'view'>('particles');
  const [captureStatus, setCaptureStatus] = useState<'idle' | 'capturing' | 'saved'>('idle');
  const [capturedDims, setCapturedDims] = useState<{ width: number; height: number } | null>(null);
  const captureTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (captureTimerRef.current !== null) {
        window.clearTimeout(captureTimerRef.current);
      }
    };
  }, []);

  const handleCaptureClick = async () => {
    if (!onCapturePng || captureStatus === 'capturing') return;
    setCaptureStatus('capturing');
    try {
      const dims = await onCapturePng();
      if (dims) {
        setCapturedDims(dims);
        setCaptureStatus('saved');
        if (captureTimerRef.current !== null) {
          window.clearTimeout(captureTimerRef.current);
        }
        captureTimerRef.current = window.setTimeout(() => {
          setCaptureStatus('idle');
        }, 2200);
      } else {
        setCaptureStatus('idle');
      }
    } catch {
      setCaptureStatus('idle');
    }
  };

  // Input states for direct typing
  const handleProtonChange = (val: number) => {
    const p = Math.max(1, Math.min(118, val || 1));
    // When protons change in standard mode, synchronize standard neutrons and electrons unless user wants manual
    onUpdateParticles(p, neutrons, electrons);
  };

  const handleNeutronChange = (val: number) => {
    const n = Math.max(0, Math.min(200, val || 0));
    onUpdateParticles(protons, n, electrons);
  };

  const handleElectronChange = (val: number) => {
    const e = Math.max(0, Math.min(125, val || 0));
    onUpdateParticles(protons, neutrons, e);
  };

  const handlePresetElement = (p: number, n: number, e: number) => {
    onSetCustomShells(undefined);
    onUpdateParticles(p, n, e);
  };

  const handleCustomShellStep = (shellIndex: number, delta: number) => {
    // Current shell array
    const current = customShells ? [...customShells] : shellInfos.map((s) => s.count);
    while (current.length <= shellIndex) current.push(0);
    const newCount = Math.max(0, current[shellIndex] + delta);
    current[shellIndex] = newCount;
    // Calculate new total electrons
    const totalE = current.reduce((sum, c) => sum + c, 0);
    onSetCustomShells(current);
    onUpdateParticles(protons, neutrons, totalE);
  };

  const handleResetToGroundState = () => {
    onSetCustomShells(undefined);
    onUpdateParticles(protons, neutrons, protons);
  };

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-full max-w-4xl px-3 sm:px-4 transition-all duration-300 pointer-events-auto ${
        isCollapsed ? 'translate-y-[calc(100%-46px)]' : 'translate-y-0'
      }`}
    >
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Dock Header & Collapse Toggle */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('particles')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'particles'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Particles &amp; Charge</span>
            </button>

            <button
              onClick={() => setActiveTab('shells')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'shells'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Shells &amp; Orbitals</span>
            </button>

            <button
              onClick={() => setActiveTab('view')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'view'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>3D Visuals &amp; Camera</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onCapturePng && (
              <button
                onClick={handleCaptureClick}
                disabled={captureStatus === 'capturing'}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                  captureStatus === 'saved'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 hover:text-cyan-200 border-cyan-500/35'
                } disabled:opacity-60`}
                title="Capture current 3D atomic model as a high-resolution PNG image"
                aria-label="Capture 3D Atom PNG"
              >
                {captureStatus === 'saved' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden sm:inline">
                      Saved{capturedDims ? ` (${capturedDims.width}×${capturedDims.height})` : ''}
                    </span>
                    <span className="sm:hidden">Saved</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden sm:inline">
                      {captureStatus === 'capturing' ? 'Capturing...' : 'Capture PNG'}
                    </span>
                    <span className="sm:hidden">PNG</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              aria-label={isCollapsed ? 'Show Controls Dock' : 'Hide Controls Dock'}
            >
              {isCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tab 1: Particle Numbers & Inputs */}
        {activeTab === 'particles' && (
          <div className="p-4 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Protons Control */}
              <div className="bg-slate-950/70 border border-red-500/30 rounded-xl p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-red-400 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shadow-sm" />
                    Protons (Z)
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">Charge: +1e each</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleProtonChange(protons - 1)}
                    disabled={protons <= 1}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 font-bold text-base flex items-center justify-center transition-colors"
                    aria-label="Decrease Protons"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="118"
                    value={protons}
                    onChange={(e) => handleProtonChange(parseInt(e.target.value, 10))}
                    className="w-full text-center py-1 font-mono text-lg font-bold bg-slate-900 border border-slate-700 rounded-lg text-red-300 focus:outline-none focus:border-red-400"
                    aria-label="Number of Protons"
                  />
                  <button
                    onClick={() => handleProtonChange(protons + 1)}
                    disabled={protons >= 118}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 font-bold text-base flex items-center justify-center transition-colors"
                    aria-label="Increase Protons"
                  >
                    +
                  </button>
                </div>
                <input
                  type="range"
                  min="1"
                  max="118"
                  value={protons}
                  onChange={(e) => handleProtonChange(parseInt(e.target.value, 10))}
                  className="mt-2.5 accent-red-500 cursor-pointer w-full"
                />
              </div>

              {/* Neutrons Control */}
              <div className="bg-slate-950/70 border border-sky-500/30 rounded-xl p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block shadow-sm" />
                    Neutrons (N)
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">Charge: 0e (Isotopes)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNeutronChange(neutrons - 1)}
                    disabled={neutrons <= 0}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 font-bold text-base flex items-center justify-center transition-colors"
                    aria-label="Decrease Neutrons"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    value={neutrons}
                    onChange={(e) => handleNeutronChange(parseInt(e.target.value, 10))}
                    className="w-full text-center py-1 font-mono text-lg font-bold bg-slate-900 border border-slate-700 rounded-lg text-sky-300 focus:outline-none focus:border-sky-400"
                    aria-label="Number of Neutrons"
                  />
                  <button
                    onClick={() => handleNeutronChange(neutrons + 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base flex items-center justify-center transition-colors"
                    aria-label="Increase Neutrons"
                  >
                    +
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max="180"
                  value={neutrons}
                  onChange={(e) => handleNeutronChange(parseInt(e.target.value, 10))}
                  className="mt-2.5 accent-sky-500 cursor-pointer w-full"
                />
              </div>

              {/* Electrons Control */}
              <div className="bg-slate-950/70 border border-cyan-500/30 rounded-xl p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block shadow-sm" />
                    Electrons (e⁻)
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">Charge: -1e (Ions)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleElectronChange(electrons - 1)}
                    disabled={electrons <= 0}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 font-bold text-base flex items-center justify-center transition-colors"
                    aria-label="Decrease Electrons"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={electrons}
                    onChange={(e) => handleElectronChange(parseInt(e.target.value, 10))}
                    className="w-full text-center py-1 font-mono text-lg font-bold bg-slate-900 border border-slate-700 rounded-lg text-cyan-300 focus:outline-none focus:border-cyan-400"
                    aria-label="Number of Electrons"
                  />
                  <button
                    onClick={() => handleElectronChange(electrons + 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base flex items-center justify-center transition-colors"
                    aria-label="Increase Electrons"
                  >
                    +
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max="120"
                  value={electrons}
                  onChange={(e) => handleElectronChange(parseInt(e.target.value, 10))}
                  className="mt-2.5 accent-cyan-400 cursor-pointer w-full"
                />
              </div>
            </div>

            {/* Quick Presets & Ion Shortcuts */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-400 font-medium mr-1">Quick Atoms:</span>
                {[
                  { label: 'H (1)', p: 1, n: 0, e: 1 },
                  { label: 'He (2)', p: 2, n: 2, e: 2 },
                  { label: 'C (6)', p: 6, n: 6, e: 6 },
                  { label: 'O (8)', p: 8, n: 8, e: 8 },
                  { label: 'Na (11)', p: 11, n: 12, e: 11 },
                  { label: 'Na⁺', p: 11, n: 12, e: 10 },
                  { label: 'Cl (17)', p: 17, n: 18, e: 17 },
                  { label: 'Cl⁻', p: 17, n: 18, e: 18 },
                  { label: 'Fe (26)', p: 26, n: 30, e: 26 },
                  { label: 'Au (79)', p: 79, n: 118, e: 79 },
                  { label: 'U (92)', p: 92, n: 146, e: 92 },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handlePresetElement(item.p, item.n, item.e)}
                    className="px-2 py-0.5 rounded text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 transition-colors border border-slate-700/60"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleResetToGroundState}
                className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5 transition-colors"
                title="Reset electrons to match neutral atom"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Neutral Ground State</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Shells, Subshells & Quantum Rules */}
        {activeTab === 'shells' && (
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-1 border-b border-slate-800">
              <span className="font-semibold text-slate-300">
                Principal Quantum Shells (n = 1..7, Bohr 2n² capacity)
              </span>
              <span className="text-[11px] text-cyan-400">
                {customShells ? '⚡ Custom Shell Mode (Excited State)' : '✓ Ground State (Aufbau Order)'}
              </span>
            </div>

            {/* Shell Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {shellInfos.map((shell, idx) => {
                const percent = Math.min(100, Math.round((shell.count / shell.maxCapacity) * 100));
                const isFull = shell.count >= shell.maxCapacity;

                return (
                  <div
                    key={shell.n}
                    className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 flex flex-col justify-between hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">
                        {shell.letter} <span className="text-[10px] text-slate-400">(n={shell.n})</span>
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1 rounded ${
                          isFull ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'
                        }`}
                      >
                        {shell.count}/{shell.maxCapacity}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full my-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="text-[10px] text-slate-400 font-mono truncate mb-1.5" title={shell.orbitals.join(', ')}>
                      {shell.orbitals.join(', ')}
                    </div>

                    {/* Stepper for custom electron allocation */}
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800/60">
                      <button
                        onClick={() => handleCustomShellStep(idx, -1)}
                        disabled={shell.count <= 0}
                        className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 text-xs font-bold flex items-center justify-center"
                        title="Remove electron from this shell"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold text-cyan-300">{shell.count}</span>
                      <button
                        onClick={() => handleCustomShellStep(idx, 1)}
                        className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center"
                        title="Add electron to this shell"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quantum Numbers Legend */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                <span className="font-semibold text-slate-200">Principal (n):</span> Shell energy level (1, 2, 3...)
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                <span className="font-semibold text-slate-200">Azimuthal (l):</span> Subshell shape (0=s, 1=p, 2=d, 3=f)
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                <span className="font-semibold text-slate-200">Magnetic (mₗ):</span> Spatial orientation (-l to +l)
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                <span className="font-semibold text-slate-200">Spin (mₛ):</span> Pauli intrinsic spin (±½)
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: 3D Visuals & Camera Controls */}
        {activeTab === 'view' && (
          <div className="p-4 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Visualization Mode */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Visualization Model
                </label>
                <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => onSetMode('bohr')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                      mode === 'bohr'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Bohr Shells
                  </button>
                  <button
                    onClick={() => onSetMode('quantum')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                      mode === 'quantum'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    3D Orbitals
                  </button>
                  <button
                    onClick={() => onSetMode('hybrid')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                      mode === 'hybrid'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Hybrid Model
                  </button>
                </div>
              </div>

              {/* Shell Spacing / Exploded View */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Shell Spacing / Expansion
                  </label>
                  <span className="text-xs font-mono text-cyan-400">{shellSpacing.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="2.4"
                  step="0.1"
                  value={shellSpacing}
                  onChange={(e) => onSetShellSpacing(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                  aria-label="Shell Spacing Slider"
                />
              </div>

              {/* Orbit Animation Speed */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Electron Orbit Speed
                  </label>
                  <span className="text-xs font-mono text-indigo-400">
                    {speed === 0 ? 'Paused' : `${speed}x`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onSetSpeed(speed === 0 ? 1 : 0)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                    title={speed === 0 ? 'Play Animation' : 'Pause Animation'}
                    aria-label={speed === 0 ? 'Play' : 'Pause'}
                  >
                    {speed === 0 ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400" />}
                  </button>
                  {[0.5, 1, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => onSetSpeed(s)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
                        speed === s
                          ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Camera View Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Camera Viewpoints:</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onApplyCameraPreset('perspective')}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>3D Perspective</span>
                </button>
                <button
                  onClick={() => onApplyCameraPreset('top')}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-purple-400" />
                  <span>Top-Down (Bohr)</span>
                </button>
                <button
                  onClick={() => onApplyCameraPreset('nucleus')}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5 text-red-400" />
                  <span>Nucleus Focus</span>
                </button>
                <button
                  onClick={() => onApplyCameraPreset('valence')}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Valence Shell Focus</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
