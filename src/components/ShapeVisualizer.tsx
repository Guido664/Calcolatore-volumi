/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ShapeType } from '../types';

interface ShapeVisualizerProps {
  type: ShapeType;
  activeField: string | null;
  inputs: Record<string, number>;
}

export default function ShapeVisualizer({ type, activeField, inputs }: ShapeVisualizerProps) {
  // Helper to determine line style based on active field
  const getLineStyle = (field: string) => {
    const isActive = activeField === field;
    return {
      stroke: isActive ? '#2563eb' : '#94a3b8', // Blue 600 vs Slate 400
      strokeWidth: isActive ? 3 : 1.5,
      strokeDasharray: isActive ? 'none' : '4,4',
      transition: { duration: 0.2 },
    };
  };

  const getLabelStyle = (field: string) => {
    const isActive = activeField === field;
    return {
      fill: isActive ? '#2563eb' : '#64748b', // Blue 600 vs Slate 500
      fontWeight: isActive ? 'bold' : 'normal',
      fontSize: isActive ? '12px' : '10px',
      transition: { duration: 0.2 },
    };
  };

  return (
    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[250px] relative overflow-hidden shadow-xs">
      <div className="absolute top-3 left-3 flex items-center space-x-1.5 text-xs font-mono text-slate-400">
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
        <span>Schema Interattivo (cm)</span>
      </div>

      {type === 'parallelepipedo' && (
        <svg viewBox="0 0 220 220" className="w-48 h-48 drop-shadow-sm">
          {/* Main 3D Box Wireframe / Solid */}
          {/* Back edges */}
          <path d="M 40 70 L 100 40 L 160 70" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
          <path d="M 100 40 L 100 100" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />

          {/* Solid Faces (semi-transparent for beauty) */}
          <path d="M 40 70 L 100 100 L 160 70 L 100 40 Z" fill="#e2e8f0" fillOpacity="0.4" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M 40 70 L 100 100 L 100 160 L 40 130 Z" fill="#cbd5e1" fillOpacity="0.3" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M 100 100 L 160 70 L 160 130 L 100 160 Z" fill="#94a3b8" fillOpacity="0.1" stroke="#94a3b8" strokeWidth="1.5" />

          {/* Highlight overlays on top of the edges */}
          {/* Lunghezza Edge (Bottom-Left slant) */}
          <motion.path
            d="M 40 130 L 100 160"
            fill="none"
            {...getLineStyle('lunghezza')}
          />
          {/* Larghezza Edge (Bottom-Right slant) */}
          <motion.path
            d="M 100 160 L 160 130"
            fill="none"
            {...getLineStyle('larghezza')}
          />
          {/* Altezza Edge (Front-Vertical) */}
          <motion.path
            d="M 100 100 L 100 160"
            fill="none"
            {...getLineStyle('altezza')}
          />

          {/* Dimension Helper Lines and Labels */}
          {/* Lunghezza helper line */}
          <g>
            <line x1="30" y1="135" x2="90" y2="165" stroke="#94a3b8" strokeWidth="0.5" />
            {/* Arrows */}
            <polygon points="30,135 35,134 33,138" fill="#94a3b8" />
            <polygon points="90,165 85,166 87,162" fill="#94a3b8" />
            <motion.text
              x="50"
              y="160"
              textAnchor="middle"
              className="font-mono"
              {...getLabelStyle('lunghezza')}
            >
              L: {inputs.lunghezza || '0'}
            </motion.text>
          </g>

          {/* Larghezza helper line */}
          <g>
            <line x1="110" y1="165" x2="170" y2="135" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="110,165 115,162 113,166" fill="#94a3b8" />
            <polygon points="170,135 165,134 167,138" fill="#94a3b8" />
            <motion.text
              x="150"
              y="160"
              textAnchor="middle"
              className="font-mono"
              {...getLabelStyle('larghezza')}
            >
              W: {inputs.larghezza || '0'}
            </motion.text>
          </g>

          {/* Altezza helper line */}
          <g>
            <line x1="175" y1="70" x2="175" y2="130" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="175,70 173,75 177,75" fill="#94a3b8" />
            <polygon points="175,130 173,125 177,125" fill="#94a3b8" />
            <motion.text
              x="188"
              y="104"
              textAnchor="middle"
              className="font-mono"
              {...getLabelStyle('altezza')}
            >
              H: {inputs.altezza || '0'}
            </motion.text>
          </g>
        </svg>
      )}

      {type === 'cilindro' && (
        <svg viewBox="0 0 220 220" className="w-48 h-48 drop-shadow-sm">
          {/* Background Solid Cylinder */}
          {/* Curved Bottom Solid */}
          <path d="M 40 140 A 60 20 0 0 0 160 140 L 160 60 A 60 20 0 0 1 40 60 Z" fill="#e2e8f0" fillOpacity="0.4" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M 40 140 A 60 20 0 0 1 160 140" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3,3" />
          
          {/* Top Face */}
          <ellipse cx="100" cy="60" rx="60" ry="20" fill="#cbd5e1" fillOpacity="0.3" stroke="#94a3b8" strokeWidth="1.5" />

          {/* Hollow inner hole if diametroInterno > 0 */}
          {inputs.diametroInterno > 0 && (
            <>
              {/* Inner hole outline top */}
              <ellipse cx="100" cy="60" rx="30" ry="10" fill="#94a3b8" fillOpacity="0.2" stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
              {/* Vertical dotted inner tube boundaries */}
              <line x1="70" y1="60" x2="70" y2="140" stroke="#cbd5e1" strokeWidth="0.8" strokeDasharray="2,2" />
              <line x1="130" y1="60" x2="130" y2="140" stroke="#cbd5e1" strokeWidth="0.8" strokeDasharray="2,2" />
            </>
          )}

          {/* Interactive Outlines on top */}
          {/* Height Line on Left */}
          <motion.line
            x1="40"
            y1="60"
            x2="40"
            y2="140"
            {...getLineStyle('altezza')}
          />
          {/* Height Line on Right */}
          <motion.line
            x1="160"
            y1="60"
            x2="160"
            y2="140"
            {...getLineStyle('altezza')}
          />

          {/* Outer Diameter Line (top diameter) */}
          <motion.line
            x1="40"
            y1="60"
            x2="160"
            y2="60"
            {...getLineStyle('diametroEsterno')}
          />

          {/* Inner Diameter Line (centered inside top) */}
          {inputs.diametroInterno > 0 && (
            <motion.line
              x1="70"
              y1="60"
              x2="130"
              y2="60"
              {...getLineStyle('diametroInterno')}
            />
          )}

          {/* Dimension Annotations */}
          {/* Height Label */}
          <g>
            <line x1="25" y1="60" x2="25" y2="140" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="25,60 23,65 27,65" fill="#94a3b8" />
            <polygon points="25,140 23,135 27,135" fill="#94a3b8" />
            <motion.text
              x="14"
              y="104"
              textAnchor="middle"
              className="font-mono"
              {...getLabelStyle('altezza')}
            >
              H: {inputs.altezza || '0'}
            </motion.text>
          </g>

          {/* Outer Diameter Label (drawn below the cylinder top) */}
          <g>
            <line x1="40" y1="35" x2="160" y2="35" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="40,35 45,33 45,37" fill="#94a3b8" />
            <polygon points="160,35 155,33 155,37" fill="#94a3b8" />
            <motion.text
              x="100"
              y="28"
              textAnchor="middle"
              className="font-mono"
              {...getLabelStyle('diametroEsterno')}
            >
              Esterno (D): {inputs.diametroEsterno || '0'}
            </motion.text>
          </g>

          {/* Inner Diameter Label */}
          {inputs.diametroInterno > 0 && (
            <g>
              <line x1="70" y1="48" x2="130" y2="48" stroke="#2563eb" strokeWidth="0.5" />
              <polygon points="70,48 73,46 73,50" fill="#2563eb" />
              <polygon points="130,48 127,46 127,50" fill="#2563eb" />
              <motion.text
                x="100"
                y="45"
                textAnchor="middle"
                className="font-mono text-[9px]"
                {...getLabelStyle('diametroInterno')}
              >
                Interno (d): {inputs.diametroInterno || '0'}
              </motion.text>
            </g>
          )}
        </svg>
      )}

      {type === 'scale' && (
        <svg viewBox="0 0 220 220" className="w-48 h-48 drop-shadow-sm">
          {/* Staircase Profile Solid */}
          {/* Draw three steps with a base slab */}
          <path
            d="M 30 180 L 30 145 L 75 145 L 75 110 L 120 110 L 120 75 L 165 75 L 165 110 Q 145 130 110 160 L 50 205 Z"
            fill="#cbd5e1"
            fillOpacity="0.4"
            stroke="#94a3b8"
            strokeWidth="1"
          />

          {/* Clean lines for active highlighted fields */}
          {/* Alzata (Vertical of step 2) */}
          <motion.line
            x1="75"
            y1="145"
            x2="75"
            y2="110"
            {...getLineStyle('alzata')}
          />

          {/* Pedata (Horizontal of step 2) */}
          <motion.line
            x1="75"
            y1="110"
            x2="120"
            y2="110"
            {...getLineStyle('pedata')}
          />

          {/* Spessore Base Slab (perpendicular width represented at bottom) */}
          <motion.line
            x1="110"
            y1="160"
            x2="130"
            y2="140"
            {...getLineStyle('spessoreBase')}
          />

          {/* Staircase 3D width representation helper */}
          {/* Isometric slant line to represent Width (Larghezza) */}
          <motion.path
            d="M 120 75 L 145 60 L 190 60 L 165 75"
            fill="#e2e8f0"
            fillOpacity="0.5"
            stroke="#94a3b8"
            strokeWidth="1"
          />
          <motion.line
            x1="120"
            y1="75"
            x2="145"
            y2="60"
            {...getLineStyle('larghezzaRampa')}
          />

          {/* Labels & Annotations */}
          {/* Alzata Annotation */}
          <g>
            <line x1="60" y1="145" x2="60" y2="110" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="60,145 58,140 62,140" fill="#94a3b8" />
            <polygon points="60,110 58,115 62,115" fill="#94a3b8" />
            <motion.text
              x="48"
              y="131"
              textAnchor="middle"
              className="font-mono text-[9px]"
              {...getLabelStyle('alzata')}
            >
              Alz: {inputs.alzata || '0'}
            </motion.text>
          </g>

          {/* Pedata Annotation */}
          <g>
            <line x1="75" y1="98" x2="120" y2="98" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="75,98 80,96 80,100" fill="#94a3b8" />
            <polygon points="120,98 115,96 115,100" fill="#94a3b8" />
            <motion.text
              x="97"
              y="93"
              textAnchor="middle"
              className="font-mono text-[9px]"
              {...getLabelStyle('pedata')}
            >
              Ped: {inputs.pedata || '0'}
            </motion.text>
          </g>

          {/* Spessore Base Annotation */}
          <g>
            <motion.text
              x="142"
              y="160"
              textAnchor="start"
              className="font-mono text-[9px]"
              {...getLabelStyle('spessoreBase')}
            >
              Spess: {inputs.spessoreBase || '0'}
            </motion.text>
          </g>

          {/* Width Annotation */}
          <g>
            <motion.text
              x="133"
              y="53"
              textAnchor="middle"
              className="font-mono text-[9px]"
              {...getLabelStyle('larghezzaRampa')}
            >
              Largh: {inputs.larghezzaRampa || '0'}
            </motion.text>
          </g>

          {/* Steps count Badge indicator */}
          <g className="cursor-default">
            <rect x="15" y="25" width="60" height="15" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.5" />
            <motion.text
              x="45"
              y="35"
              textAnchor="middle"
              className="font-mono text-[9px]"
              {...getLabelStyle('numeroGradini')}
            >
              Gradini: {inputs.numeroGradini || '0'}
            </motion.text>
          </g>
        </svg>
      )}

      {type === 'prisma_triangolare' && (
        <svg viewBox="0 0 220 220" className="w-48 h-48 drop-shadow-sm">
          {/* Back hidden edges */}
          <path d="M 100 110 L 180 110" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
          <path d="M 100 110 L 140 40" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
          <path d="M 100 110 L 40 140" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />

          {/* Solid/Semi-transparent faces */}
          {/* Bottom */}
          <path d="M 40 140 L 120 140 L 180 110 L 100 110 Z" fill="#cbd5e1" fillOpacity="0.2" stroke="#94a3b8" strokeWidth="1" />
          {/* Right face */}
          <path d="M 120 140 L 80 70 L 140 40 L 180 110 Z" fill="#94a3b8" fillOpacity="0.1" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Front triangular face */}
          <path d="M 40 140 L 120 140 L 80 70 Z" fill="#e2e8f0" fillOpacity="0.4" stroke="#94a3b8" strokeWidth="1.5" />

          {/* Dotted altitude line inside front triangle */}
          <line x1="80" y1="140" x2="80" y2="70" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />

          {/* Highlight overlays */}
          {/* Base Triangolo */}
          <motion.path
            d="M 40 140 L 120 140"
            fill="none"
            {...getLineStyle('baseTriangolo')}
          />
          {/* Altezza Triangolo (Front Altitude) */}
          <motion.path
            d="M 80 70 L 80 140"
            fill="none"
            {...getLineStyle('altezzaTriangolo')}
          />
          {/* Lunghezza Prisma */}
          <motion.path
            d="M 120 140 L 180 110"
            fill="none"
            {...getLineStyle('lunghezzaPrisma')}
          />

          {/* Dimension Helper Lines and Labels */}
          {/* Base helper line */}
          <g>
            <line x1="40" y1="155" x2="120" y2="155" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="40,155 45,153 45,157" fill="#94a3b8" />
            <polygon points="120,155 115,153 115,157" fill="#94a3b8" />
            <motion.text
              x="80"
              y="168"
              textAnchor="middle"
              className="font-mono text-[9px]"
              {...getLabelStyle('baseTriangolo')}
            >
              Base (B): {inputs.baseTriangolo || '0'}
            </motion.text>
          </g>

          {/* Altezza label */}
          <g>
            <motion.text
              x="95"
              y="110"
              textAnchor="start"
              className="font-mono text-[9px]"
              {...getLabelStyle('altezzaTriangolo')}
            >
              Alt (H): {inputs.altezzaTriangolo || '0'}
            </motion.text>
          </g>

          {/* Lunghezza helper line */}
          <g>
            <line x1="128" y1="147" x2="188" y2="117" stroke="#94a3b8" strokeWidth="0.5" />
            <polygon points="128,147 133,144 131,148" fill="#94a3b8" />
            <polygon points="188,117 183,116 185,120" fill="#94a3b8" />
            <motion.text
              x="164"
              y="142"
              textAnchor="middle"
              className="font-mono text-[9px]"
              {...getLabelStyle('lunghezzaPrisma')}
            >
              Spess (S): {inputs.lunghezzaPrisma || '0'}
            </motion.text>
          </g>
        </svg>
      )}

      {/* Visual dimensions specs details */}
      <div className="mt-2 text-[10px] text-slate-400 text-center px-4 leading-relaxed font-mono">
        {type === 'parallelepipedo' && "Volume = Lunghezza x Larghezza x Altezza"}
        {type === 'cilindro' && (inputs.diametroInterno > 0 
          ? "Volume = π x (R_est² - R_int²) x Altezza [Tubo Cavo]"
          : "Volume = π x R_est² x Altezza [Cilindro Pieno]"
        )}
        {type === 'scale' && "Volume = N x Largh x [ (Alz x Ped / 2) + Spess x √(Alz² + Ped²) ]"}
        {type === 'prisma_triangolare' && "Volume = (Base Triangolo x Altezza Triangolo / 2) x Spessore Prisma"}
      </div>
    </div>
  );
}
