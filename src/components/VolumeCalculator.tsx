/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { HelpCircle, Save, FileDown, Layers, Box, Disc, Triangle } from 'lucide-react';
import { CalculationItem, ShapeType } from '../types';
import ShapeVisualizer from './ShapeVisualizer';
import { exportSingleToPdf } from '../utils/pdfExport';

interface VolumeCalculatorProps {
  onSaveCalculation: (item: CalculationItem) => void;
}

export default function VolumeCalculator({ onSaveCalculation }: VolumeCalculatorProps) {
  const [activeShape, setActiveShape] = useState<ShapeType>('parallelepipedo');
  const [activeField, setActiveField] = useState<string | null>(null);

  // States for inputs
  const [parallelepipedo, setParallelepipedo] = useState({
    lunghezza: 100,
    larghezza: 100,
    altezza: 100,
  });

  const [cilindro, setCilindro] = useState({
    diametroEsterno: 60,
    diametroInterno: 0,
    altezza: 120,
  });

  const [scale, setScale] = useState({
    alzata: 17,
    pedata: 29,
    spessoreBase: 15,
    larghezzaRampa: 120,
    numeroGradini: 15,
  });

  const [prismaTriangolare, setPrismaTriangolare] = useState({
    baseTriangolo: 100,
    altezzaTriangolo: 100,
    lunghezzaPrisma: 100,
  });

  const [notes, setNotes] = useState('');

  // Calculate volume live
  const calculatedVolume = useMemo(() => {
    let cm3 = 0;

    if (activeShape === 'parallelepipedo') {
      const { lunghezza, larghezza, altezza } = parallelepipedo;
      cm3 = lunghezza * larghezza * altezza;
    } else if (activeShape === 'cilindro') {
      const { diametroEsterno, diametroInterno, altezza } = cilindro;
      const rEst = diametroEsterno / 2;
      const rInt = diametroInterno / 2;
      const areaEst = Math.PI * Math.pow(rEst, 2);
      const areaInt = diametroInterno > 0 ? Math.PI * Math.pow(rInt, 2) : 0;
      const netArea = areaEst - areaInt;
      cm3 = netArea * altezza;
    } else if (activeShape === 'scale') {
      const { alzata, pedata, spessoreBase, larghezzaRampa, numeroGradini } = scale;
      
      // Triangles Volume
      const stepTriangleCm2 = (alzata * pedata) / 2;
      const stepsVolumeCm3 = numeroGradini * stepTriangleCm2 * larghezzaRampa;
      
      // Slope / Slab (Soletta) Volume
      // Length along the slope for a single step
      const stepSlopeLengthCm = Math.sqrt(Math.pow(alzata, 2) + Math.pow(pedata, 2));
      const totalSlopeLengthCm = numeroGradini * stepSlopeLengthCm;
      const baseSlabVolumeCm3 = spessoreBase * totalSlopeLengthCm * larghezzaRampa;
      
      cm3 = stepsVolumeCm3 + baseSlabVolumeCm3;
    } else if (activeShape === 'prisma_triangolare') {
      const { baseTriangolo, altezzaTriangolo, lunghezzaPrisma } = prismaTriangolare;
      cm3 = 0.5 * baseTriangolo * altezzaTriangolo * lunghezzaPrisma;
    }

    // Clamp negatives/NaN
    if (isNaN(cm3) || cm3 < 0) {
      cm3 = 0;
    }

    const liters = cm3 / 1000;
    const m3 = cm3 / 1000000;

    return { cm3, liters, m3 };
  }, [activeShape, parallelepipedo, cilindro, scale, prismaTriangolare]);

  const handleSave = () => {
    let currentInputs: Record<string, number> = {};
    let shapeTitle = '';

    if (activeShape === 'parallelepipedo') {
      currentInputs = { ...parallelepipedo };
      shapeTitle = `Parallelepipedo (${parallelepipedo.lunghezza}x${parallelepipedo.larghezza}x${parallelepipedo.altezza} cm)`;
    } else if (activeShape === 'cilindro') {
      currentInputs = { ...cilindro };
      shapeTitle = `Cilindro (D.Est ${cilindro.diametroEsterno}cm${cilindro.diametroInterno > 0 ? `, D.Int ${cilindro.diametroInterno}cm` : ''}, H ${cilindro.altezza}cm)`;
    } else if (activeShape === 'scale') {
      currentInputs = { ...scale };
      shapeTitle = `Scala (${scale.numeroGradini} gradini, Alz ${scale.alzata}cm, Ped ${scale.pedata}cm)`;
    } else if (activeShape === 'prisma_triangolare') {
      currentInputs = { ...prismaTriangolare };
      shapeTitle = `Prisma Triangolare (B ${prismaTriangolare.baseTriangolo}cm, H ${prismaTriangolare.altezzaTriangolo}cm, S ${prismaTriangolare.lunghezzaPrisma}cm)`;
    }

    const newItem: CalculationItem = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      type: activeShape,
      title: shapeTitle,
      inputs: currentInputs,
      volumeCm3: calculatedVolume.cm3,
      volumeLiters: calculatedVolume.liters,
      volumeM3: calculatedVolume.m3,
      notes: notes.trim() || undefined,
    };

    onSaveCalculation(newItem);
    setNotes(''); // Clear note after saving
  };

  const handleExportCurrentPdf = () => {
    let currentInputs: Record<string, number> = {};
    let shapeTitle = '';

    if (activeShape === 'parallelepipedo') {
      currentInputs = { ...parallelepipedo };
      shapeTitle = `Parallelepipedo (${parallelepipedo.lunghezza}x${parallelepipedo.larghezza}x${parallelepipedo.altezza} cm)`;
    } else if (activeShape === 'cilindro') {
      currentInputs = { ...cilindro };
      shapeTitle = `Cilindro (D.Est ${cilindro.diametroEsterno}cm, H ${cilindro.altezza}cm)`;
    } else if (activeShape === 'scale') {
      currentInputs = { ...scale };
      shapeTitle = `Scala (${scale.numeroGradini} gradini)`;
    } else if (activeShape === 'prisma_triangolare') {
      currentInputs = { ...prismaTriangolare };
      shapeTitle = `Prisma Triangolare (${prismaTriangolare.baseTriangolo}x${prismaTriangolare.altezzaTriangolo}x${prismaTriangolare.lunghezzaPrisma} cm)`;
    }

    const temporaryItem: CalculationItem = {
      id: 'current',
      timestamp: new Date().toISOString(),
      type: activeShape,
      title: shapeTitle,
      inputs: currentInputs,
      volumeCm3: calculatedVolume.cm3,
      volumeLiters: calculatedVolume.liters,
      volumeM3: calculatedVolume.m3,
      notes: notes.trim() || undefined,
    };

    exportSingleToPdf(temporaryItem);
  };

  const getInputs = () => {
    if (activeShape === 'parallelepipedo') return parallelepipedo;
    if (activeShape === 'cilindro') return cilindro;
    if (activeShape === 'prisma_triangolare') return prismaTriangolare;
    return scale;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Input controls panel (Left 7 Columns) */}
      <div id="calculator-inputs" className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl shadow-sm p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2.5">
            Seleziona la Figura Solida
          </label>
          
          {/* Custom Select Dropdown Dropdown (menu a tendina requested) */}
          <div className="relative">
            <select
              value={activeShape}
              onChange={(e) => {
                setActiveShape(e.target.value as ShapeType);
                setActiveField(null);
              }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3.5 pl-11 pr-10 appearance-none focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-base font-medium cursor-pointer transition-all shadow-xs"
            >
              <option value="parallelepipedo">Parallelepipedo (Prisma Rettangolare)</option>
              <option value="cilindro">Cilindro (Pieno o Tubo Cavo)</option>
              <option value="scale">Scala / Gradinata (Alzata, Pedata, Soletta)</option>
              <option value="prisma_triangolare">Prisma Triangolare (o Cuneo)</option>
            </select>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              {activeShape === 'parallelepipedo' && <Box className="w-5 h-5" />}
              {activeShape === 'cilindro' && <Disc className="w-5 h-5" />}
              {activeShape === 'scale' && <Layers className="w-5 h-5" />}
              {activeShape === 'prisma_triangolare' && <Triangle className="w-5 h-5" />}
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>



        {/* Dynamic Measurement Inputs Form */}
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <span className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
            Misure Richieste (in centimetri)
          </span>

          {activeShape === 'parallelepipedo' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Lunghezza (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={parallelepipedo.lunghezza}
                  onFocus={(e) => {
                    setActiveField('lunghezza');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setParallelepipedo({ ...parallelepipedo, lunghezza: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Larghezza (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={parallelepipedo.larghezza}
                  onFocus={(e) => {
                    setActiveField('larghezza');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setParallelepipedo({ ...parallelepipedo, larghezza: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Altezza (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={parallelepipedo.altezza}
                  onFocus={(e) => {
                    setActiveField('altezza');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setParallelepipedo({ ...parallelepipedo, altezza: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>
            </div>
          )}

          {activeShape === 'cilindro' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Diametro Esterno (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cilindro.diametroEsterno}
                  onFocus={(e) => {
                    setActiveField('diametroEsterno');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setCilindro({ ...cilindro, diametroEsterno: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Diametro Interno (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cilindro.diametroInterno}
                  onFocus={(e) => {
                    setActiveField('diametroInterno');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setCilindro({ ...cilindro, diametroInterno: Math.max(0, Math.min(cilindro.diametroEsterno - 0.1, parseFloat(e.target.value) || 0)) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Altezza (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cilindro.altezza}
                  onFocus={(e) => {
                    setActiveField('altezza');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setCilindro({ ...cilindro, altezza: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>
            </div>
          )}

          {activeShape === 'scale' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Alzata Gradino (cm)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={scale.alzata}
                    onFocus={(e) => {
                      setActiveField('alzata');
                      e.target.select();
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(e) => setScale({ ...scale, alzata: Math.max(0.1, parseFloat(e.target.value) || 0) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Pedata Gradino (cm)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={scale.pedata}
                    onFocus={(e) => {
                      setActiveField('pedata');
                      e.target.select();
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(e) => setScale({ ...scale, pedata: Math.max(0.1, parseFloat(e.target.value) || 0) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Spessore Soletta Base (cm)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={scale.spessoreBase}
                    onFocus={(e) => {
                      setActiveField('spessoreBase');
                      e.target.select();
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(e) => setScale({ ...scale, spessoreBase: Math.max(0, parseFloat(e.target.value) || 0) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Larghezza Rampa Scala (cm)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={scale.larghezzaRampa}
                    onFocus={(e) => {
                      setActiveField('larghezzaRampa');
                      e.target.select();
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(e) => setScale({ ...scale, larghezzaRampa: Math.max(1, parseFloat(e.target.value) || 0) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Numero di Gradini / Alzate
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={scale.numeroGradini}
                    onFocus={(e) => {
                      setActiveField('numeroGradini');
                      e.target.select();
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(e) => setScale({ ...scale, numeroGradini: Math.max(1, parseInt(e.target.value, 10) || 0) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {activeShape === 'prisma_triangolare' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Base Triangolo (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={prismaTriangolare.baseTriangolo}
                  onFocus={(e) => {
                    setActiveField('baseTriangolo');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setPrismaTriangolare({ ...prismaTriangolare, baseTriangolo: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Altezza Triangolo (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={prismaTriangolare.altezzaTriangolo}
                  onFocus={(e) => {
                    setActiveField('altezzaTriangolo');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setPrismaTriangolare({ ...prismaTriangolare, altezzaTriangolo: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Spessore Prisma (cm)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={prismaTriangolare.lunghezzaPrisma}
                  onFocus={(e) => {
                    setActiveField('lunghezzaPrisma');
                    e.target.select();
                  }}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setPrismaTriangolare({ ...prismaTriangolare, lunghezzaPrisma: Math.max(0, parseFloat(e.target.value) || 0) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Optional Notes/Description */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Nota o Descrizione del calcolo (Opzionale)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onFocus={(e) => e.target.select()}
            placeholder="es. Calcestruzzo per pilastro d'ingresso, scavo cortile, ecc..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden transition-all text-sm"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleSave}
            disabled={calculatedVolume.cm3 === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-5 py-3.5 flex items-center justify-center space-x-2 transition-all shadow-xs disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md active:scale-98"
          >
            <Save className="w-5 h-5" />
            <span>Salva nello Storico</span>
          </button>
          
          <button
            type="button"
            onClick={handleExportCurrentPdf}
            disabled={calculatedVolume.cm3 === 0}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl px-5 py-3.5 flex items-center justify-center space-x-2 transition-all border border-slate-200 shadow-xs hover:shadow-sm active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileDown className="w-5 h-5 text-blue-600" />
            <span>Esporta PDF</span>
          </button>
        </div>
      </div>

      {/* Visual representation & Live Result panel (Right 5 Columns) */}
      <div className="lg:col-span-5 space-y-6">
        {/* Shape diagram */}
        <ShapeVisualizer
          type={activeShape}
          activeField={activeField}
          inputs={getInputs()}
        />

        {/* Real-time calculated volumes panel */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-800 space-y-5 relative overflow-hidden">
          {/* Decorative glowing gradient circle background */}
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <div>
            <span className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-1 font-mono">
              Volume Calcolato Live
            </span>
            <h3 className="text-sm text-slate-300 font-medium truncate">
              {activeShape === 'parallelepipedo' && 'Parallelepipedo Rettangolo'}
              {activeShape === 'cilindro' && (cilindro.diametroInterno > 0 ? 'Tubo Cilindrico Cavo' : 'Cilindro Pieno')}
              {activeShape === 'scale' && `Stallazione Scale (${scale.numeroGradini} Gradini)`}
              {activeShape === 'prisma_triangolare' && 'Prisma Triangolare (Cuneo)'}
            </h3>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-800">
            {/* Unit 1: Cubic Meters (M3) */}
            <div className="flex justify-between items-baseline">
              <span className="text-slate-400 text-sm font-medium">Metri Cubi (m³)</span>
              <div className="text-right">
                <span className="text-2xl sm:text-3xl font-extrabold text-blue-300 font-mono">
                  {calculatedVolume.m3.toLocaleString('it-IT', {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 6,
                  })}
                </span>
                <span className="text-xs text-blue-400 ml-1 font-bold">mc</span>
              </div>
            </div>

            {/* Unit 2: Liters (L) */}
            <div className="flex justify-between items-baseline bg-slate-800/40 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-300 text-xs font-semibold">Litri (dm³)</span>
              <div className="text-right">
                <span className="text-lg font-bold text-white font-mono">
                  {calculatedVolume.liters.toLocaleString('it-IT', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-xs text-slate-400 ml-1 font-semibold">L</span>
              </div>
            </div>

            {/* Unit 3: Cubic Centimeters (CM3) */}
            <div className="flex justify-between items-baseline">
              <span className="text-slate-400 text-xs font-medium">Cen. Cubi (cm³)</span>
              <div className="text-right font-mono">
                <span className="text-sm font-semibold text-slate-200">
                  {calculatedVolume.cm3.toLocaleString('it-IT', {
                    maximumFractionDigits: 0,
                  })}
                </span>
                <span className="text-xs text-slate-400 ml-1">cc</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 italic text-center pt-2 font-mono">
            * I calcoli vengono effettuati istantaneamente al variare delle misure.
          </div>
        </div>
      </div>
    </div>
  );
}
