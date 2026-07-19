/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Ruler, Calculator, Database } from 'lucide-react';
import { CalculationItem } from './types';
import VolumeCalculator from './components/VolumeCalculator';
import HistoryList from './components/HistoryList';

export default function App() {
  const [history, setHistory] = useState<CalculationItem[]>([]);

  // Load history from localStorage on startup
  useEffect(() => {
    try {
      const saved = localStorage.getItem('volume_calc_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history from localStorage:', e);
    }
  }, []);

  // Save history to localStorage whenever it changes
  const saveToStorage = (newHistory: CalculationItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem('volume_calc_history', JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to save history to localStorage:', e);
    }
  };

  const handleSaveCalculation = (newItem: CalculationItem) => {
    const updated = [newItem, ...history];
    saveToStorage(updated);
  };

  const handleDeleteItem = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    saveToStorage(updated);
  };

  const handleClearAll = () => {
    saveToStorage([]);
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    const updated = history.map((item) => {
      if (item.id === id) {
        return { ...item, notes: notes || undefined };
      }
      return item;
    });
    saveToStorage(updated);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans flex flex-col selection:bg-blue-500/10 selection:text-blue-900 pb-16">

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* App Elegant Header - Sticky at the top */}
        <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-50/95 flex flex-col md:flex-row md:items-center justify-between gap-4 pt-[6px] pb-[7px] border-b border-slate-200 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 -mt-[30px] mb-[18px]">
          <div className="flex items-center space-x-4">
            <div className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-sm">
              <Ruler className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-black text-slate-950 tracking-tight">
                  Calcolatore di Volumi
                </h1>
                <span className="bg-blue-100 text-blue-800 font-bold text-[9px] px-1.5 py-0.5 rounded-full uppercase">
                  v1.2 Pro
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <a
              href="#calculator-inputs"
              className="bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs px-3.5 py-2 rounded-xl transition-all border border-slate-200 flex items-center space-x-1.5 shadow-sm"
            >
              <Calculator className="w-4 h-4 text-blue-600" />
              <span>Nuovo Calcolo</span>
            </a>
            <a
              href="#storico-sezione"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs px-3.5 py-2 rounded-xl transition-all border border-slate-200/50 flex items-center space-x-1.5"
            >
              <Database className="w-4 h-4 text-blue-700" />
              <span>Storico ({history.length})</span>
            </a>
          </div>
        </header>

        {/* Section 1: Dynamic Calculator */}
        <section className="space-y-4">
          <div className="flex items-center space-x-2 text-slate-800">
            <div className="p-1 bg-blue-100 text-blue-800 rounded-lg">
              <Calculator className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold tracking-tight uppercase text-slate-500 text-xs">
              Configuratore Dimensionale Solidi
            </h2>
          </div>
          <VolumeCalculator onSaveCalculation={handleSaveCalculation} />
        </section>

        {/* Section 2: Calculation History */}
        <section className="pt-6 border-t border-slate-200 space-y-4">
          <div className="flex items-center space-x-2 text-slate-800">
            <div className="p-1 bg-blue-100 text-blue-800 rounded-lg">
              <Database className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold tracking-tight uppercase text-slate-500 text-xs">
              Archivio & Reportistica Storica
            </h2>
          </div>
          <HistoryList
            items={history}
            onDeleteItem={handleDeleteItem}
            onClearAll={handleClearAll}
            onUpdateNotes={handleUpdateNotes}
          />
        </section>
      </main>


    </div>
  );
}
