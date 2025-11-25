import { atom } from 'jotai';
import type { GeometryData, GeometryType } from '@multi-tab-comm/message-bus';

/**
 * Selected geometry atom - stores the currently selected geometry on the map
 */
export const selectedGeometryAtom = atom<{
  geometry: GeometryData | null;
  geometryType: GeometryType | null;
  metadata?: Record<string, unknown>;
} | null>(null);

/**
 * Highlighted geometry atom - stores the currently highlighted geometry on the map
 */
export const highlightedGeometryAtom = atom<{
  geometry: GeometryData | null;
  geometryType: GeometryType | null;
  metadata?: Record<string, unknown>;
} | null>(null);

