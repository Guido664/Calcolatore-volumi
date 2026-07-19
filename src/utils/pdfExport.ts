/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import { CalculationItem, ShapeType } from '../types';

// Helper to translate shape type
const getShapeLabel = (type: ShapeType): string => {
  switch (type) {
    case 'parallelepipedo':
      return 'Parallelepipedo';
    case 'cilindro':
      return 'Cilindro';
    case 'scale':
      return 'Scala / Gradinata';
    case 'prisma_triangolare':
      return 'Prisma Triangolare (Cuneo)';
    default:
      return type;
  }
};

// Helper to format inputs for display in PDF
const formatInputs = (item: CalculationItem): string => {
  const parts: string[] = [];
  if (item.type === 'parallelepipedo') {
    parts.push(`Lunghezza: ${item.inputs.lunghezza} cm`);
    parts.push(`Larghezza: ${item.inputs.larghezza} cm`);
    parts.push(`Altezza: ${item.inputs.altezza} cm`);
  } else if (item.type === 'cilindro') {
    parts.push(`Diametro Esterno: ${item.inputs.diametroEsterno} cm`);
    if (item.inputs.diametroInterno > 0) {
      parts.push(`Diametro Interno: ${item.inputs.diametroInterno} cm (Cavo)`);
    } else {
      parts.push('Cilindro Pieno');
    }
    parts.push(`Altezza: ${item.inputs.altezza} cm`);
  } else if (item.type === 'scale') {
    parts.push(`Alzata: ${item.inputs.alzata} cm`);
    parts.push(`Pedata: ${item.inputs.pedata} cm`);
    parts.push(`Spessore Base: ${item.inputs.spessoreBase} cm`);
    parts.push(`Larghezza Rampa: ${item.inputs.larghezzaRampa} cm`);
    parts.push(`Gradini: ${item.inputs.numeroGradini}`);
  } else if (item.type === 'prisma_triangolare') {
    parts.push(`Base Triangolo: ${item.inputs.baseTriangolo} cm`);
    parts.push(`Altezza Triangolo: ${item.inputs.altezzaTriangolo} cm`);
    parts.push(`Spessore Prisma: ${item.inputs.lunghezzaPrisma} cm`);
  }
  return parts.join(', ');
};

export const exportSingleToPdf = (item: CalculationItem) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Pure Monochrome Palette
  const darkTextColor = [0, 0, 0];       // Pure Black
  const mutedTextColor = [100, 100, 100]; // Slate Gray
  const lineSeparatorColor = [180, 180, 180]; // Gray line

  // Let's write the Title and Meta Info
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('RAPPORTO DI CALCOLO VOLUME', 15, 20);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text(`Data di calcolo: ${new Date(item.timestamp).toLocaleString('it-IT')}`, 15, 26);
  if (item.notes) {
    doc.text(`Nota/Descrizione: ${item.notes}`, 15, 31);
  }

  // Thick solid separator line under header
  doc.setDrawColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setLineWidth(0.4);
  doc.line(15, 36, 195, 36);

  // Section 1: Shape Details
  let currentY = 46;
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Dettagli Figura Solida', 15, currentY);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Tipo di Solido: ${getShapeLabel(item.type)}`, 15, currentY + 6);
  
  currentY += 16;

  // Thin separator
  doc.setDrawColor(lineSeparatorColor[0], lineSeparatorColor[1], lineSeparatorColor[2]);
  doc.setLineWidth(0.2);
  doc.line(15, currentY, 195, currentY);

  // Section 2: Input Measurements
  currentY += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Misure Inserite', 15, currentY);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  currentY += 6;

  const drawRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 20, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(value, 100, currentY);
    
    doc.setDrawColor(lineSeparatorColor[0], lineSeparatorColor[1], lineSeparatorColor[2]);
    doc.setLineWidth(0.15);
    doc.line(15, currentY + 3, 195, currentY + 3);
    currentY += 8;
  };

  if (item.type === 'parallelepipedo') {
    drawRow('Lunghezza', `${item.inputs.lunghezza} cm`);
    drawRow('Larghezza', `${item.inputs.larghezza} cm`);
    drawRow('Altezza', `${item.inputs.altezza} cm`);
  } else if (item.type === 'cilindro') {
    drawRow('Diametro Esterno (D)', `${item.inputs.diametroEsterno} cm`);
    drawRow('Diametro Interno (d)', `${item.inputs.diametroInterno} cm (${item.inputs.diametroInterno > 0 ? 'Cilindro Cavo' : 'Cilindro Pieno'})`);
    drawRow('Altezza (H)', `${item.inputs.altezza} cm`);
  } else if (item.type === 'scale') {
    drawRow('Alzata Gradino', `${item.inputs.alzata} cm`);
    drawRow('Pedata Gradino', `${item.inputs.pedata} cm`);
    drawRow('Spessore Soletta di Base', `${item.inputs.spessoreBase} cm`);
    drawRow('Larghezza Rampa', `${item.inputs.larghezzaRampa} cm`);
    drawRow('Numero di Gradini', `${item.inputs.numeroGradini}`);
  } else if (item.type === 'prisma_triangolare') {
    drawRow('Base Triangolo', `${item.inputs.baseTriangolo} cm`);
    drawRow('Altezza Triangolo', `${item.inputs.altezzaTriangolo} cm`);
    drawRow('Spessore Prisma', `${item.inputs.lunghezzaPrisma} cm`);
  }

  // Section 3: Calculated Volume
  currentY += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Volume Calcolato', 15, currentY);
  
  currentY += 8;

  // Let's format values beautifully
  const m3Val = item.volumeM3.toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 6 });
  const litersVal = item.volumeLiters.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const cm3Val = item.volumeCm3.toLocaleString('it-IT', { maximumFractionDigits: 0 });

  // Large bold Volume Display in black
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`${m3Val} m³ (Metri Cubi)`, 20, currentY);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Equivalente a:`, 20, currentY + 8);
  doc.setFont('helvetica', 'bold');
  doc.text(`${litersVal} Litri (dm³)`, 50, currentY + 8);
  doc.text(`${cm3Val} cm³ (Centimetri Cubi)`, 50, currentY + 14);

  // Note footer
  currentY += 25;
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.text('* 1 Litro = 1 dm³ = 1.000 cm³. 1 Metro Cubo (m³) = 1.000 Litri.', 15, currentY);

  // Footer Branding
  doc.setDrawColor(lineSeparatorColor[0], lineSeparatorColor[1], lineSeparatorColor[2]);
  doc.setLineWidth(0.3);
  doc.line(15, 275, 195, 275);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text('Calcolatore di Volumi - Esportazione Singolo Calcolo', 15, 280);
  doc.text('Pagina 1 di 1', 180, 280);

  // Save PDF
  doc.save(`Calcolo_Volume_${getShapeLabel(item.type).replace(/\s/g, '_')}_${item.id.substring(0,6)}.pdf`);
};

export const exportHistoryToPdf = (items: CalculationItem[], isFiltered = false) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // Pure Monochrome Palette
  const darkTextColor = [0, 0, 0];       // Pure Black
  const mutedTextColor = [80, 80, 80];    // Slate Gray
  const separatorColor = [200, 200, 200];  // Light Gray for subtle lines

  // Title section
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(isFiltered ? 'REPORT STORICO CALCOLI DI VOLUME (FILTRATO)' : 'REPORT STORICO CALCOLI DI VOLUME', 10, 16);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
  doc.text(`Totale elementi: ${items.length} | Data Report: ${new Date().toLocaleString('it-IT')}`, 10, 22);

  // Totals display at top-right
  const totalM3 = items.reduce((acc, curr) => acc + curr.volumeM3, 0);
  const totalLiters = items.reduce((acc, curr) => acc + curr.volumeLiters, 0);
  
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(`VOLUME TOTALE: ${totalM3.toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 4 })} m³`, 225, 16);

  // Separation line below header
  doc.setDrawColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setLineWidth(0.4);
  doc.line(10, 26, 287, 26);

  // Table Headers
  let currentY = 30;
  
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  
  doc.text('FIGURA GEOMETRICA', 12, currentY + 5);
  doc.text('DETTAGLI MISURE (cm)', 50, currentY + 5);
  doc.text('VOLUME (m³)', 185, currentY + 5);
  doc.text('NOTE / DESCRIZIONE', 220, currentY + 5);

  currentY += 8;

  // Under-header line
  doc.setDrawColor(separatorColor[0], separatorColor[1], separatorColor[2]);
  doc.setLineWidth(0.2);
  doc.line(10, currentY, 287, currentY);

  // Table Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  items.forEach((item) => {
    // Page break if too many rows
    if (currentY > 175) {
      doc.addPage('landscape');
      
      // Draw Minimal Header again on new page
      doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(isFiltered ? 'REPORT STORICO CALCOLI (FILTRATO) - Continua' : 'REPORT STORICO CALCOLI - Continua', 10, 14);
      
      doc.setDrawColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
      doc.setLineWidth(0.4);
      doc.line(10, 18, 287, 18);
      
      currentY = 22;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('FIGURA GEOMETRICA', 12, currentY + 5);
      doc.text('DETTAGLI MISURE (cm)', 50, currentY + 5);
      doc.text('VOLUME (m³)', 185, currentY + 5);
      doc.text('NOTE / DESCRIZIONE', 220, currentY + 5);

      currentY += 8;
      
      doc.setDrawColor(separatorColor[0], separatorColor[1], separatorColor[2]);
      doc.setLineWidth(0.2);
      doc.line(10, currentY, 287, currentY);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
    }

    doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
    
    // Draw row content (No Date & Time column)
    doc.setFont('helvetica', 'bold');
    doc.text(getShapeLabel(item.type), 12, currentY + 5);
    doc.setFont('helvetica', 'normal');

    const measuresStr = formatInputs(item);
    // Truncate measures if too long (expanded space allows up to ~95 characters comfortably)
    const shortMeasures = measuresStr.length > 95 ? measuresStr.substring(0, 92) + '...' : measuresStr;
    doc.text(shortMeasures, 50, currentY + 5);

    const m3Formatted = item.volumeM3.toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 4 }) + ' m³';
    doc.text(m3Formatted, 185, currentY + 5);

    const notesStr = item.notes || '-';
    const shortNotes = notesStr.length > 40 ? notesStr.substring(0, 37) + '...' : notesStr;
    doc.text(shortNotes, 220, currentY + 5);

    // Draw bottom cell line
    doc.setDrawColor(separatorColor[0], separatorColor[1], separatorColor[2]);
    doc.setLineWidth(0.1);
    doc.line(10, currentY + 7.5, 287, currentY + 7.5);

    currentY += 7.5;
  });

  // Summary box or section at the end of the list
  if (currentY > 175) {
    doc.addPage('landscape');
    currentY = 20;
  }

  // Draw final top separator line for summary
  doc.setDrawColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setLineWidth(0.4);
  doc.line(10, currentY + 4, 287, currentY + 4);

  // Clean Summary Text (Monochrome, minimalist)
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('RIASSUNTO GENERALE', 12, currentY + 10);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Elementi in archivio: ${items.length}`, 80, currentY + 10);
  doc.text(`Volume complessivo: ${totalM3.toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} m³`, 130, currentY + 10);
  doc.text(`Equivalente in litri: ${totalLiters.toLocaleString('it-IT', { maximumFractionDigits: 0 })} Litri`, 205, currentY + 10);

  // Page Numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(separatorColor[0], separatorColor[1], separatorColor[2]);
    doc.setLineWidth(0.25);
    doc.line(10, 195, 287, 195);
    
    doc.setTextColor(mutedTextColor[0], mutedTextColor[1], mutedTextColor[2]);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text('Calcolatore di Volumi - Esportazione Storica', 10, 200);
    doc.text(`Pagina ${i} di ${totalPages}`, 272, 200);
  }

  // Save the report
  const filenamePrefix = isFiltered ? 'Storico_Calcoli_Volume_Filtrato' : 'Storico_Calcoli_Volume';
  doc.save(`${filenamePrefix}_${new Date().toISOString().substring(0,10)}.pdf`);
};
