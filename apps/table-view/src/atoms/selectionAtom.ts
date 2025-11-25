import { atom } from 'jotai';
import type { GeometryData, GeometryType } from '@multi-tab-comm/message-bus';

/**
 * Selected geometry atom - stores the currently selected geometry from table row
 */
export const selectedGeometryAtom = atom<{
  geometry: GeometryData | null;
  geometryType: GeometryType | null;
  metadata?: Record<string, unknown>;
  rowId?: string;
} | null>(null);

/**
 * Highlighted geometry atom - stores the currently highlighted geometry from table row
 */
export const highlightedGeometryAtom = atom<{
  geometry: GeometryData | null;
  geometryType: GeometryType | null;
  metadata?: Record<string, unknown>;
  rowId?: string;
} | null>(null);

