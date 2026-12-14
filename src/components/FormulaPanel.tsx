import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, Lightbulb } from 'lucide-react';
import { KINEMATICS_FORMULAS } from '../data/formulas';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const FormulaPanel: React.FC<Props> = ({ isOpen, onClose }) => {
  const [selectedId, setSelectedId] = useState<string>(KINEMATICS_FORMULAS[0].id);
  const selected = KINEMATICS_FORMULAS.find((f) => f.id === selectedId) ?? KINEMATICS_FORMULAS[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="IEB Kinematics Formula Reference Panel"
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-[#070E23] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-sky-400" />
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    IEB Grade 11 Formula Reference
                  </h2>
                  <p className="text-xs text-slate-400">Interactive study selector · SI units & usage guide</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close formula panel"
                className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Interactive Formula Selector */}
              <div>
                <div className="text-xs font-semibold text-slate-400 mb-3">
                  Select a formula to inspect variables and exam usage
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {KINEMATICS_FORMULAS.map((f) => {
                    const active = f.id === selected.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedId(f.id)}
                        className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-sky-400 bg-sky-500/10 text-white'
                            : 'border-slate-800 bg-[#0B132B] text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <div className="font-mono text-sm font-semibold text-sky-300">{f.equation}</div>
                        <div className="mt-1 text-xs text-slate-400">{f.title}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Study Card */}
              <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-6 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-4">
                  <div>
                    <div className="text-xs text-violet-300 font-medium">{selected.category}</div>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">{selected.title}</h3>
                  </div>
                  <div className="font-mono text-lg font-semibold text-sky-300">{selected.equation}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-300">When to use this formula</div>
                  <p className="text-sm leading-relaxed text-slate-300">{selected.whenToUse}</p>
                  <div className="text-xs text-slate-400">
                    Missing / not required: <span className="font-mono text-amber-300">{selected.missingVariable}</span>
                  </div>
                </div>

                {/* Variable Table */}
                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">Variables & SI Units</div>
                  <div className="overflow-hidden rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/80 text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">Symbol</th>
                          <th className="px-4 py-2.5 font-medium">Quantity</th>
                          <th className="px-4 py-2.5 font-medium">SI Unit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {selected.variables.map((v) => (
                          <tr key={v.symbol} className="text-slate-200">
                            <td className="px-4 py-2.5 font-mono font-semibold text-sky-300">{v.symbol}</td>
                            <td className="px-4 py-2.5">{v.meaning}</td>
                            <td className="px-4 py-2.5 font-mono text-emerald-300">{v.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* IEB Tip */}
                <div className="flex items-start gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
                  <Lightbulb className="h-4 w-4 shrink-0 text-violet-300 mt-0.5" />
                  <p className="text-xs leading-relaxed text-slate-200">
                    <span className="font-semibold text-white">IEB Exam Tip: </span>
                    {selected.iebTip}
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
