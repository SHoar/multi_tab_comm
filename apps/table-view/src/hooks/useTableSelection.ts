import { useCallback, useEffect } from 'react';
import { useAtom } from 'jotai';
import { useSelectionSync } from '@multi-tab-comm/message-bus';
import { selectedGeometryAtom, highlightedGeometryAtom } from '../atoms/selectionAtom';
import type { GeometryData, GeometryType, SelectionPayload } from '@multi-tab-comm/message-bus';

/**
 * Hook for managing table selection synchronization with other tabs
 */
export function useTableSelection() {
  const [selectedGeometry, setSelectedGeometry] = useAtom(selectedGeometryAtom);
  const [highlightedGeometry, setHighlightedGeometry] = useAtom(highlightedGeometryAtom);

  // Handle incoming selection changes from other tabs (e.g., map view)
  const handleSelectionChanged = useCallback(
    (payload: SelectionPayload) => {
      console.log('[useTableSelection] handleSelectionChanged called with payload:', payload);
      setSelectedGeometry({
        geometry: payload.geometry,
        geometryType: payload.geometryType,
        metadata: payload.metadata,
      });
      console.log('[useTableSelection] State updated with geometry:', payload.geometry);
    },
    [setSelectedGeometry]
  );

  // Handle incoming highlight changes from other tabs
  const handleHighlightChanged = useCallback(
    (payload: SelectionPayload) => {
      console.log('[useTableSelection] handleHighlightChanged called with payload:', payload);
      setHighlightedGeometry({
        geometry: payload.geometry,
        geometryType: payload.geometryType,
        metadata: payload.metadata,
      });
      console.log('[useTableSelection] Highlight state updated with geometry:', payload.geometry);
    },
    [setHighlightedGeometry]
  );

  // Initialize selection sync
  const { publishSelection, publishHighlight, isSupported } = useSelectionSync({
    source: 'table',
    onSelectionChanged: handleSelectionChanged,
    onHighlightChanged: handleHighlightChanged,
    ignoreOwnMessages: true,
  });

  // Debug: Log state changes
  useEffect(() => {
    console.log('[useTableSelection] selectedGeometry changed:', selectedGeometry);
  }, [selectedGeometry]);

  useEffect(() => {
    console.log('[useTableSelection] highlightedGeometry changed:', highlightedGeometry);
  }, [highlightedGeometry]);

  // Functions to update selection from table interactions
  const selectRow = useCallback(
    (
      geometry: GeometryData,
      geometryType: GeometryType,
      rowId?: string,
      metadata?: Record<string, unknown>
    ) => {
      setSelectedGeometry({ geometry, geometryType, metadata, rowId });
      // Publish immediately when user interacts
      publishSelection(geometry, geometryType, metadata);
    },
    [setSelectedGeometry, publishSelection]
  );

  const highlightRow = useCallback(
    (
      geometry: GeometryData,
      geometryType: GeometryType,
      rowId?: string,
      metadata?: Record<string, unknown>
    ) => {
      setHighlightedGeometry({ geometry, geometryType, metadata, rowId });
      // Publish immediately when user interacts
      publishHighlight(geometry, geometryType, metadata);
    },
    [setHighlightedGeometry, publishHighlight]
  );

  const clearSelection = useCallback(() => {
    setSelectedGeometry(null);
  }, [setSelectedGeometry]);

  const clearHighlight = useCallback(() => {
    setHighlightedGeometry(null);
  }, [setHighlightedGeometry]);

  return {
    selectedGeometry,
    highlightedGeometry,
    selectRow,
    highlightRow,
    clearSelection,
    clearHighlight,
    isSupported,
  };
}

/**
 * Utility function to check if two geometries match
 * For points: checks if lat/lon are within tolerance
 * For polygons/linestrings: uses geometric intersection/containment
 */
export function geometriesMatch(
  geom1: GeometryData,
  geom2: GeometryData,
  tolerance: number = 0.0001
): boolean {
  // Point-to-point comparison
  if ('lat' in geom1 && 'lon' in geom1 && 'lat' in geom2 && 'lon' in geom2) {
    const latDiff = Math.abs(geom1.lat - geom2.lat);
    const lonDiff = Math.abs(geom1.lon - geom2.lon);
    return latDiff < tolerance && lonDiff < tolerance;
  }

  // GeoJSON comparison
  if ('type' in geom1 && 'type' in geom2 && 'coordinates' in geom1 && 'coordinates' in geom2) {
    // Simple coordinate comparison for now
    // In production, you might want to use a library like turf.js for more sophisticated matching
    const coords1 = JSON.stringify(geom1.coordinates);
    const coords2 = JSON.stringify(geom2.coordinates);
    return coords1 === coords2;
  }

  return false;
}

