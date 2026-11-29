/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { ThreeAtomCanvas, ThreeAtomCanvasHandle } from './components/ThreeAtomCanvas';
import { ElementInfoCard } from './components/ElementInfoCard';
import { ControlDock } from './components/ControlDock';
import { PeriodicTableModal } from './components/PeriodicTableModal';
import { OrbitalDiagramModal } from './components/OrbitalDiagramModal';
import { ParticleInspectorModal } from './components/ParticleInspectorModal';
import { ThreeBondingCanvas } from './components/ThreeBondingCanvas';
import { BondingLabDock } from './components/BondingLabDock';
import { FeedbackRatingModal } from './components/FeedbackRatingModal';
import { AmuCalculatorModal } from './components/AmuCalculatorModal';
import { SelectedParticle } from './types/chemistry';
import { FeedbackItem, FeedbackStats } from './types/feedback';
import { MOLECULE_PRESETS } from './utils/bonding';
import { fetchFeedback, computeStats, INITIAL_FEEDBACK } from './utils/feedback';
import { Star, MessageSquare } from 'lucide-react';
import {
  getElement,
  getChargeInfo,
  getIsotopeInfo,
  calculateElectronConfiguration,
  calculateElectronShells,
  getShellInfos,
  calculateAmuDetails,
} from './utils/chemistry';

export default function App() {
  // State for atomic composition
  const [protons, setProtons] = useState<number>(6); // Carbon default
  const [neutrons, setNeutrons] = useState<number>(6); // Carbon-12
  const [electrons, setElectrons] = useState<number>(6); // Neutral atom
  const [customShells, setCustomShells] = useState<number[] | undefined>(undefined);

  // 3D Visualizer settings
  const [mode, setMode] = useState<'bohr' | 'quantum' | 'hybrid'>('bohr');
  const [speed, setSpeed] = useState<number>(1);
  const [shellSpacing, setShellSpacing] = useState<number>(1.2);
  const [showTrails, setShowTrails] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showNucleusDetails, setShowNucleusDetails] = useState<boolean>(true);

  // Inspector & Camera
  const atomCanvasRef = useRef<ThreeAtomCanvasHandle>(null);
  const [selectedParticle, setSelectedParticle] = useState<SelectedParticle | null>(null);
  const [cameraPreset, setCameraPreset] = useState<'perspective' | 'top' | 'nucleus' | 'valence' | null>(null);

  // Modals
  const [isPeriodicTableOpen, setIsPeriodicTableOpen] = useState<boolean>(false);
  const [isOrbitalDiagramOpen, setIsOrbitalDiagramOpen] = useState<boolean>(false);
  const [isAmuModalOpen, setIsAmuModalOpen] = useState<boolean>(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);

  // Feedback & Ratings
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [feedbackStats, setFeedbackStats] = useState<FeedbackStats>(computeStats(INITIAL_FEEDBACK));

  const loadFeedbackData = useCallback(async () => {
    try {
      const data = await fetchFeedback();
      setFeedbacks(data.items);
      setFeedbackStats(data.stats);
    } catch (e) {
      console.warn('Failed to fetch feedback data', e);
    }
  }, []);

  useEffect(() => {
    loadFeedbackData();
  }, [loadFeedbackData]);

  // Global App Mode: 'atom-builder' | 'bonding-lab'
  const [appMode, setAppMode] = useState<'atom-builder' | 'bonding-lab'>('atom-builder');

  // Bonding Lab State
  const [bondingPreset, setBondingPreset] = useState<any>(MOLECULE_PRESETS[3]); // Water H2O default
  const [bondingAtomA, setBondingAtomA] = useState<number>(11); // Na
  const [bondingAtomB, setBondingAtomB] = useState<number>(17); // Cl
  const [customBond, setCustomBond] = useState<any>(null);
  const [bondDistanceScale, setBondDistanceScale] = useState<number>(1.0);
  const [showElectronCloud, setShowElectronCloud] = useState<boolean>(true);
  const [showCharges, setShowCharges] = useState<boolean>(true);

  // Computed Chemistry data
  const element = useMemo(() => getElement(protons), [protons]);
  const chargeInfo = useMemo(() => getChargeInfo(protons, electrons), [protons, electrons]);
  const isotopeInfo = useMemo(() => getIsotopeInfo(protons, neutrons), [protons, neutrons]);
  const electronConfig = useMemo(() => calculateElectronConfiguration(electrons), [electrons]);
  const amuData = useMemo(() => calculateAmuDetails(protons, neutrons, electrons), [protons, neutrons, electrons]);
  const currentShellDistribution = useMemo(() => {
    if (customShells) return customShells;
    return calculateElectronShells(electrons);
  }, [customShells, electrons]);
  const shellInfos = useMemo(() => getShellInfos(currentShellDistribution), [currentShellDistribution]);

  // Handler for particle updates
  const handleUpdateParticles = useCallback((newP: number, newN: number, newE: number) => {
    setProtons(newP);
    setNeutrons(newN);
    setElectrons(newE);
  }, []);

  // Handler for selecting an element from Periodic Table
  const handleSelectElement = useCallback((atomicNumber: number) => {
    const elem = getElement(atomicNumber);
    setProtons(elem.number);
    setNeutrons(elem.standardNeutrons);
    setElectrons(elem.number); // Neutral ground state
    setCustomShells(undefined);
  }, []);

  // Remove selected electron
  const handleRemoveSelectedElectron = useCallback(() => {
    if (electrons > 0) {
      setElectrons((prev) => Math.max(0, prev - 1));
      if (customShells) {
        setCustomShells(undefined);
      }
    }
  }, [electrons, customShells]);

  // Capture high-resolution PNG of current 3D atomic model
  const handleCapturePng = useCallback(async () => {
    if (!atomCanvasRef.current) return null;
    const massNumber = protons + neutrons;
    const chargeTag =
      chargeInfo.netCharge === 0
        ? 'neutral'
        : chargeInfo.netCharge > 0
          ? `ion-plus${chargeInfo.netCharge}`
          : `ion-minus${Math.abs(chargeInfo.netCharge)}`;
    const filename = `AtomCraft_${element.symbol}-${massNumber}_${chargeTag}_${mode}.png`;
    return atomCanvasRef.current.captureHighResPng(filename);
  }, [element.symbol, protons, neutrons, chargeInfo.netCharge, mode]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setSpeed((prev) => (prev === 0 ? 1 : 0));
      } else if (e.key === '1') {
        setMode('bohr');
      } else if (e.key === '2') {
        setMode('quantum');
      } else if (e.key === '3') {
        setMode('hybrid');
      } else if (e.key.toLowerCase() === 'p') {
        setIsPeriodicTableOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'o') {
        setIsOrbitalDiagramOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <main
      className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none"
      data-state="loaded"
      data-testid="atomcraft-app"
    >
      {/* Top Center Mode Switcher */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-auto flex items-center gap-2">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-1 shadow-2xl flex items-center gap-1 backdrop-blur-md">
          <button
            onClick={() => setAppMode('atom-builder')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              appMode === 'atom-builder'
                ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>⚛️ Atom &amp; Shell Model</span>
          </button>
          <button
            onClick={() => setAppMode('bonding-lab')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              appMode === 'bonding-lab'
                ? 'bg-indigo-500 text-white shadow-md font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>🧪 Chemical Bonding Lab</span>
          </button>
        </div>
      </div>

      {/* Top Right Action Button: Feedback & Rating */}
      <div className="absolute top-4 right-4 z-30 pointer-events-auto flex items-center gap-2">
        <button
          onClick={() => setIsFeedbackOpen(true)}
          className="group px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/90 hover:bg-slate-800/90 border border-amber-500/40 hover:border-amber-400 text-amber-300 hover:text-amber-200 transition-all flex items-center gap-2 shadow-xl backdrop-blur-md"
          title="Rate AtomCraft 3D and view community reviews"
        >
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 group-hover:scale-110 transition-transform" />
          <span>Feedback &amp; Rating</span>
          <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
            {feedbackStats.averageRating.toFixed(1)} ★
          </span>
        </button>
      </div>

      {appMode === 'atom-builder' ? (
        <>
          {/* 3D WebGL Canvas Viewport */}
          <ThreeAtomCanvas
            ref={atomCanvasRef}
            protons={protons}
            neutrons={neutrons}
            electrons={electrons}
            customShells={customShells}
            mode={mode}
            speed={speed}
            shellSpacing={shellSpacing}
            showTrails={showTrails}
            showLabels={showLabels}
            showNucleusDetails={showNucleusDetails}
            selectedParticle={selectedParticle}
            onSelectParticle={setSelectedParticle}
            cameraPreset={cameraPreset}
            onCameraPresetApplied={() => setCameraPreset(null)}
          />

          {/* Top Header / Element Information Card */}
          <ElementInfoCard
            element={element}
            protons={protons}
            neutrons={neutrons}
            electrons={electrons}
            chargeInfo={chargeInfo}
            isotopeInfo={isotopeInfo}
            electronConfig={electronConfig}
            amuData={amuData}
            onOpenPeriodicTable={() => setIsPeriodicTableOpen(true)}
            onOpenOrbitalDiagram={() => setIsOrbitalDiagramOpen(true)}
            onOpenAmuCalculator={() => setIsAmuModalOpen(true)}
          />

          {/* Particle Inspection Modal */}
          <ParticleInspectorModal
            particle={selectedParticle}
            onClose={() => setSelectedParticle(null)}
            onRemoveElectron={handleRemoveSelectedElectron}
          />

          {/* Sleek Ergonomic Bottom Dock (Collapsible, Zero Viewport Occlusion) */}
          <ControlDock
            protons={protons}
            neutrons={neutrons}
            electrons={electrons}
            onUpdateParticles={handleUpdateParticles}
            mode={mode}
            onSetMode={setMode}
            speed={speed}
            onSetSpeed={setSpeed}
            shellSpacing={shellSpacing}
            onSetShellSpacing={setShellSpacing}
            shellInfos={shellInfos}
            customShells={customShells}
            onSetCustomShells={setCustomShells}
            onApplyCameraPreset={setCameraPreset}
            onCapturePng={handleCapturePng}
          />
        </>
      ) : (
        <>
          {/* 3D Bonding Lab Viewport */}
          <ThreeBondingCanvas
            preset={bondingPreset}
            customBond={customBond}
            bondDistanceScale={bondDistanceScale}
            speed={speed}
            showElectronCloud={showElectronCloud}
            showCharges={showCharges}
            transferProgress={0}
          />

          {/* Bonding Lab Controls Dock */}
          <BondingLabDock
            currentPreset={bondingPreset}
            onSelectPreset={setBondingPreset}
            customBond={customBond}
            onUpdateCustomBond={setCustomBond}
            atomANumber={bondingAtomA}
            atomBNumber={bondingAtomB}
            onSelectAtomA={setBondingAtomA}
            onSelectAtomB={setBondingAtomB}
            bondDistanceScale={bondDistanceScale}
            onSetBondDistanceScale={setBondDistanceScale}
            showElectronCloud={showElectronCloud}
            onToggleElectronCloud={() => setShowElectronCloud(!showElectronCloud)}
            showCharges={showCharges}
            onToggleCharges={() => setShowCharges(!showCharges)}
          />
        </>
      )}

      {/* Modals */}
      <PeriodicTableModal
        isOpen={isPeriodicTableOpen}
        onClose={() => setIsPeriodicTableOpen(false)}
        onSelectElement={handleSelectElement}
        currentAtomicNumber={protons}
      />

      <OrbitalDiagramModal
        isOpen={isOrbitalDiagramOpen}
        onClose={() => setIsOrbitalDiagramOpen(false)}
        electrons={electrons}
        onUpdateElectrons={(newE) => {
          setElectrons(newE);
          setCustomShells(undefined);
        }}
      />

      {/* AMU & Nuclear Mass Defect Calculator Modal */}
      <AmuCalculatorModal
        isOpen={isAmuModalOpen}
        onClose={() => setIsAmuModalOpen(false)}
        amuData={amuData}
        elementName={element.name}
        symbol={element.symbol}
        onUpdateParticles={handleUpdateParticles}
      />

      {/* Feedback & Rating Modal */}
      <FeedbackRatingModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        feedbacks={feedbacks}
        stats={feedbackStats}
        currentAtomContext={{
          elementName: element.name,
          symbol: element.symbol,
          protons,
          neutrons,
          electrons,
        }}
        onFeedbackAdded={(newItem) => {
          setFeedbacks((prev) => [newItem, ...prev]);
          setFeedbackStats((prev) => {
            const dist = { ...prev.distribution };
            const r = newItem.rating as 1 | 2 | 3 | 4 | 5;
            dist[r] = (dist[r] || 0) + 1;
            const newTotal = prev.totalRatings + 1;
            const newSum = prev.averageRating * prev.totalRatings + newItem.rating;
            return {
              averageRating: Number((newSum / newTotal).toFixed(1)),
              totalRatings: newTotal,
              distribution: dist,
            };
          });
        }}
        onFeedbackLiked={(id, newLikes) => {
          setFeedbacks((prev) =>
            prev.map((item) => (item.id === id ? { ...item, likes: newLikes } : item))
          );
        }}
      />
    </main>
  );
}
