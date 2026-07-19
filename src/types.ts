/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ShapeType = 'parallelepipedo' | 'cilindro' | 'scale' | 'prisma_triangolare';

export interface CalculationItem {
  id: string;
  timestamp: string;
  type: ShapeType;
  title: string;
  inputs: Record<string, number>;
  volumeCm3: number;
  volumeLiters: number;
  volumeM3: number;
  notes?: string;
}
