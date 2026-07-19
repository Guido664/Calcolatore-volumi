/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trash2,
  FileDown,
  Search,
  Calendar,
  Filter,
  Edit2,
  AlertTriangle,
  Check,
  X,
  Database,
  BarChart3,
  Scale,
  Box,
  Disc,
  Layers,
  ArrowUpDown,
  Triangle,
} from 'lucide-react';
import { CalculationItem, ShapeType } from '../types';
import { exportSingleToPdf, exportHistoryToPdf } from '../utils/pdfExport';

interface HistoryListProps {
  items: CalculationItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onUpdateNotes: (id: string, notes: string) => void;
}

export default function HistoryList({
  items,
  onDeleteItem,
  onClearAll,
  onUpdateNotes,
}: HistoryListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  
  // Note inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Clear all confirmation
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Helper to get Icon based on shape
  const getShapeIcon = (type: ShapeType) => {
    switch (type) {
      case 'parallelepipedo':
        return <Box className="w-5 h-5 text-indigo-600" />;
      case 'cilindro':
        return <Disc className="w-5 h-5 text-amber-600" />;
      case 'scale':
        return <Layers className="w-5 h-5 text-blue-600" />;
      case 'prisma_triangolare':
        return <Triangle className="w-5 h-5 text-emerald-600" />;
    }
  };

  const getShapeBadgeStyle = (type: ShapeType) => {
    switch (type) {
      case 'parallelepipedo':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'cilindro':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'scale':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'prisma_triangolare':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  // Handle Edit Notes Save
  const saveNoteChange = (id: string) => {
    onUpdateNotes(id, editText.trim());
    setEditingId(null);
  };

  // Filter and Search item list
  const processedItems = useMemo(() => {
    let result = [...items];

    // Filter by type
    if (selectedFilter !== 'all') {
      result = result.filter((item) => item.type === selectedFilter);
    }

    // Filter by search text
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.notes && item.notes.toLowerCase().includes(q))
      );
    }

    // Sort order
    result.sort((a, b) => {
      const dateA = new Date(a.timestamp).getTime();
      const dateB = new Date(b.timestamp).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [items, selectedFilter, searchTerm, sortOrder]);

  // Stats calculation
  const stats = useMemo(() => {
    if (processedItems.length === 0) return { totalM3: 0, totalLiters: 0, count: 0, mainShape: '-' };
    const totalM3 = processedItems.reduce((sum, item) => sum + item.volumeM3, 0);
    const totalLiters = processedItems.reduce((sum, item) => sum + item.volumeLiters, 0);
    
    // Determine most calculated shape
    const counts = processedItems.reduce((acc, curr) => {
      acc[curr.type] = (acc[curr.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    let mainShape = 'Parallelepipedo';
    let max = 0;
    Object.entries(counts).forEach(([key, val]) => {
      const countVal = val as number;
      if (countVal > max) {
        max = countVal;
        if (key === 'cilindro') mainShape = 'Cilindro';
        if (key === 'scale') mainShape = 'Scale';
        if (key === 'prisma_triangolare') mainShape = 'Prisma Triangolare';
      }
    });

    return { totalM3, totalLiters, count: processedItems.length, mainShape };
  }, [processedItems]);

  const isFiltered = selectedFilter !== 'all' || searchTerm.trim() !== '';

  return (
    <div id="storico-sezione" className="space-y-6">
      {/* Dynamic Statistics Cards */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-100">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">Calcoli Totali</span>
              <span className="text-xl font-extrabold text-slate-800 font-mono">{stats.count}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">Volume Totale (m³)</span>
              <span className="text-xl font-extrabold text-slate-800 font-mono">
                {stats.totalM3.toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 4 })}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">Volume Totale (Litri)</span>
              <span className="text-xl font-extrabold text-slate-800 font-mono">
                {stats.totalLiters.toLocaleString('it-IT', { maximumFractionDigits: 0 })} L
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center space-x-4 shadow-2xs">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">Solido Frequente</span>
              <span className="text-sm font-extrabold text-slate-800 truncate block max-w-[120px]">
                {stats.mainShape}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Storico dei Calcoli</h2>
            <p className="text-xs text-slate-400">Gestisci i tuoi calcoli salvati ed esporta in formato PDF</p>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {isFiltered && (
                <button
                  type="button"
                  onClick={() => exportHistoryToPdf(processedItems, true)}
                  disabled={processedItems.length === 0}
                  className="bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 disabled:hover:bg-emerald-50 text-emerald-700 font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all border border-emerald-200/50"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Rapporto Filtrato PDF ({processedItems.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => exportHistoryToPdf(items, false)}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all border border-blue-200/50"
              >
                <FileDown className="w-4 h-4" />
                <span>Rapporto Completo PDF ({items.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all border border-red-200/30"
              >
                <Trash2 className="w-4 h-4" />
                <span>Svuota Storico</span>
              </button>
            </div>
          )}
        </div>

        {/* Clear All Confirmation Modal/Overlay */}
        <AnimatePresence>
          {showClearConfirm && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start space-x-3 text-red-800">
                <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-sm block">Sei sicuro di voler svuotare lo storico?</span>
                  <span className="text-xs text-red-600">Questa operazione eliminerà definitivamente tutti i calcoli salvati.</span>
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setShowClearConfirm(false);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition-colors"
                >
                  Sì, Elimina tutto
                </button>
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs px-3.5 py-1.5 rounded-lg transition-colors border border-slate-200"
                >
                  Annulla
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters and Search Bar */}
        {items.length > 0 && (
          <div className="flex flex-col md:flex-row gap-4 items-center pt-2 border-t border-slate-100">
            {/* Search Box */}
            <div className="relative w-full md:flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cerca per nota, descrizione o caratteristiche..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-hidden text-xs transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  Cancellare
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              <button
                type="button"
                onClick={() => setSelectedFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  selectedFilter === 'all'
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                Tutti
              </button>
              <button
                type="button"
                onClick={() => setSelectedFilter('parallelepipedo')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 ${
                  selectedFilter === 'parallelepipedo'
                    ? 'bg-indigo-700 text-white'
                    : 'bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 border border-indigo-100'
                }`}
              >
                <Box className="w-3 h-3" />
                <span>Parallelepipedi</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedFilter('cilindro')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 ${
                  selectedFilter === 'cilindro'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50/50 hover:bg-amber-50 text-amber-700 border border-amber-100'
                }`}
              >
                <Disc className="w-3 h-3" />
                <span>Cilindri</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedFilter('scale')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 ${
                  selectedFilter === 'scale'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50/50 hover:bg-blue-50 text-blue-700 border border-blue-100'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Scale</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedFilter('prisma_triangolare')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1 ${
                  selectedFilter === 'prisma_triangolare'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-50/50 hover:bg-emerald-50 text-emerald-700 border border-emerald-100'
                }`}
              >
                <Triangle className="w-3 h-3" />
                <span>Prismi Triangolari</span>
              </button>

              <button
                type="button"
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                title="Ordina per data"
                className="p-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {processedItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <div className="p-4 bg-slate-100 text-slate-400 rounded-full mb-3">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-slate-700 font-bold text-sm">
              {items.length === 0 ? 'Nessun calcolo in archivio' : 'Nessun risultato trovato'}
            </h3>
            <p className="text-slate-400 text-xs mt-1 max-w-sm">
              {items.length === 0
                ? 'Inserisci le misure ed effettua un calcolo qui sopra, poi clicca su "Salva nello Storico" per registrarlo.'
                : 'Prova a modificare i termini di ricerca o a resettare i filtri.'}
            </p>
          </div>
        )}

        {/* calculations list */}
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {processedItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-50 hover:bg-slate-100/50 border border-slate-200 rounded-2xl p-4 md:p-5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  {/* Title Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${getShapeBadgeStyle(item.type)} flex items-center space-x-1`}>
                      {getShapeIcon(item.type)}
                      <span className="ml-1">
                        {item.type === 'scale' 
                          ? 'Scala' 
                          : item.type === 'parallelepipedo' 
                          ? 'Parallelepipedo' 
                          : item.type === 'cilindro' 
                          ? 'Cilindro' 
                          : 'Prisma Triangolare'}
                      </span>
                    </span>

                    <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {new Date(item.timestamp).toLocaleDateString('it-IT')} {new Date(item.timestamp).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </span>
                  </div>

                  {/* Main measurements display */}
                  <div className="text-slate-800 font-bold text-sm">
                    {item.title}
                  </div>

                  {/* Measurement detail chips */}
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-500 text-xs font-mono">
                    {item.type === 'parallelepipedo' && (
                      <>
                        <span>Lun: {item.inputs.lunghezza} cm</span>
                        <span>•</span>
                        <span>Lar: {item.inputs.larghezza} cm</span>
                        <span>•</span>
                        <span>Alt: {item.inputs.altezza} cm</span>
                      </>
                    )}
                    {item.type === 'cilindro' && (
                      <>
                        <span>D.Est: {item.inputs.diametroEsterno} cm</span>
                        {item.inputs.diametroInterno > 0 && (
                          <>
                            <span>•</span>
                            <span>D.Int: {item.inputs.diametroInterno} cm</span>
                          </>
                        )}
                        <span>•</span>
                        <span>Alt: {item.inputs.altezza} cm</span>
                      </>
                    )}
                    {item.type === 'scale' && (
                      <>
                        <span>Alz: {item.inputs.alzata} cm</span>
                        <span>•</span>
                        <span>Ped: {item.inputs.pedata} cm</span>
                        <span>•</span>
                        <span>Soletta: {item.inputs.spessoreBase} cm</span>
                        <span>•</span>
                        <span>Larg: {item.inputs.larghezzaRampa} cm</span>
                        <span>•</span>
                        <span>Gradini: {item.inputs.numeroGradini}</span>
                      </>
                    )}
                    {item.type === 'prisma_triangolare' && (
                      <>
                        <span>Base: {item.inputs.baseTriangolo} cm</span>
                        <span>•</span>
                        <span>Alt: {item.inputs.altezzaTriangolo} cm</span>
                        <span>•</span>
                        <span>Spess: {item.inputs.lunghezzaPrisma} cm</span>
                      </>
                    )}
                  </div>

                  {/* Notes Block */}
                  <div className="pt-1.5">
                    {editingId === item.id ? (
                      <div className="flex items-center space-x-1.5 w-full max-w-md pt-1">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          placeholder="Aggiungi una nota..."
                          className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-600 flex-1 font-sans"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveNoteChange(item.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => saveNoteChange(item.id)}
                          className="p-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors border border-blue-200"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1.5 group max-w-lg">
                        <span className={`text-xs ${item.notes ? 'text-slate-600 font-medium bg-slate-100/50 border border-slate-200/40 px-2 py-0.5 rounded-md' : 'text-slate-400 italic'}`}>
                          {item.notes || 'Nessuna descrizione o nota inserita.'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditText(item.notes || '');
                          }}
                          className="text-slate-400 hover:text-blue-600 transition-colors p-0.5 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Modifica nota"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Volume & Action buttons */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 pt-3 md:pt-0 border-slate-200/50 gap-2 shrink-0">
                  {/* Calculated Volume indicator */}
                  <div className="text-left md:text-right">
                    <div className="text-sm font-extrabold text-slate-800 font-mono">
                      {item.volumeM3.toLocaleString('it-IT', {
                        minimumFractionDigits: 3,
                        maximumFractionDigits: 4,
                      })}{' '}
                      <span className="text-xs text-blue-600">m³</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {item.volumeLiters.toLocaleString('it-IT', {
                        maximumFractionDigits: 0,
                      })}{' '}
                      Litri (dm³)
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => exportSingleToPdf(item)}
                      title="Scarica PDF di questo calcolo"
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                    >
                      <FileDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      title="Elimina questo calcolo"
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
