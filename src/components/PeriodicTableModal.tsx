import React, { useState, useMemo } from 'react';
import { X, Search } from 'lucide-react';
import { PERIODIC_TABLE, getElement } from '../utils/chemistry';
import { ElementCategory, ElementData } from '../types/chemistry';

interface PeriodicTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectElement: (atomicNumber: number) => void;
  currentAtomicNumber: number;
}

export const PeriodicTableModal: React.FC<PeriodicTableModalProps> = ({
  isOpen,
  onClose,
  onSelectElement,
  currentAtomicNumber,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories: { key: ElementCategory | 'all'; label: string; color: string }[] = [
    { key: 'all', label: 'All Elements', color: 'bg-slate-700' },
    { key: 'alkali-metal', label: 'Alkali Metals', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    { key: 'alkaline-earth', label: 'Alkaline Earth', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40' },
    { key: 'transition-metal', label: 'Transition Metals', color: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
    { key: 'post-transition', label: 'Post-Transition', color: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
    { key: 'metalloid', label: 'Metalloids', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
    { key: 'reactive-nonmetal', label: 'Reactive Nonmetals', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
    { key: 'noble-gas', label: 'Noble Gases', color: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
    { key: 'lanthanide', label: 'Lanthanides', color: 'bg-pink-500/20 text-pink-300 border-pink-500/40' },
    { key: 'actinide', label: 'Actinides', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
  ];

  // Generate all 118 elements
  const allElements = useMemo(() => {
    return Array.from({ length: 118 }, (_, i) => getElement(i + 1));
  }, []);

  const filteredElements = useMemo(() => {
    const q = search.toLowerCase().trim();
    return allElements.filter((elem) => {
      const matchSearch =
        !q ||
        elem.name.toLowerCase().includes(q) ||
        elem.symbol.toLowerCase().includes(q) ||
        elem.number.toString() === q;
      const matchCat = selectedCategory === 'all' || elem.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [allElements, search, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Periodic Table of Elements"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>Periodic Table of Elements</span>
              <span className="text-xs font-mono text-cyan-400 font-normal">118 Elements</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select an element to load its nuclear charge, standard isotope, and electron configuration.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close Periodic Table Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-5 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-slate-900/50">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, symbol, or atomic number (e.g., Fe, Gold, 26)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto max-w-full pb-1">
            {categories.map((c) => (
              <button
                key={c.key}
                onClick={() => setSelectedCategory(c.key)}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors border ${
                  selectedCategory === c.key
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                    : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Elements Grid */}
        <div className="p-5 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
          {filteredElements.map((elem) => {
            const isCurrent = elem.number === currentAtomicNumber;
            const categoryColors: Record<string, string> = {
              'alkali-metal': 'border-amber-500/40 text-amber-300 bg-amber-500/10',
              'alkaline-earth': 'border-yellow-500/40 text-yellow-300 bg-yellow-500/10',
              'transition-metal': 'border-blue-500/40 text-blue-300 bg-blue-500/10',
              'post-transition': 'border-teal-500/40 text-teal-300 bg-teal-500/10',
              'metalloid': 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10',
              'reactive-nonmetal': 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10',
              'noble-gas': 'border-purple-500/40 text-purple-300 bg-purple-500/10',
              'lanthanide': 'border-pink-500/40 text-pink-300 bg-pink-500/10',
              'actinide': 'border-rose-500/40 text-rose-300 bg-rose-500/10',
            };
            const catClass = categoryColors[elem.category] || 'border-slate-700 text-slate-300 bg-slate-800/40';

            return (
              <button
                key={elem.number}
                onClick={() => {
                  onSelectElement(elem.number);
                  onClose();
                }}
                className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all hover:scale-[1.03] ${catClass} ${
                  isCurrent ? 'ring-2 ring-cyan-400 shadow-lg' : ''
                }`}
                aria-label={`Select ${elem.name}, symbol ${elem.symbol}, atomic number ${elem.number}`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>{elem.number}</span>
                  <span className="text-[10px]">{elem.atomicMass}</span>
                </div>
                <div className="text-xl font-bold font-mono tracking-tight my-1 text-white">
                  {elem.symbol}
                </div>
                <div className="text-[11px] font-medium truncate text-slate-200">
                  {elem.name}
                </div>
                <div className="text-[9px] font-mono text-slate-400 truncate mt-1">
                  {elem.condensedConfig || elem.groundStateConfig}
                </div>
              </button>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span>Showing {filteredElements.length} of 118 elements</span>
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
