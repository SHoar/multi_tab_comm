import { useEffect, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMapSelection, geometriesMatch } from '../hooks/useMapSelection';
import type { GeometryData, GeometryType } from '@multi-tab-comm/message-bus';

// Fix for default marker icons in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface MapViewProps {
  // Sample data - in production, this would come from your backend/API
  features?: Array<{
    id: string;
    geometry: GeometryData;
    geometryType: GeometryType;
    properties?: Record<string, unknown>;
  }>;
}

/**
 * Component to handle map updates when selection changes
 */
function MapUpdater() {
  const map = useMap();
  const { selectedGeometry } = useMapSelection();

  useEffect(() => {
    if (selectedGeometry?.geometry) {
      // Center map on selected geometry
      if ('lat' in selectedGeometry.geometry && 'lon' in selectedGeometry.geometry) {
        map.setView([selectedGeometry.geometry.lat, selectedGeometry.geometry.lon], map.getZoom());
      } else if ('coordinates' in selectedGeometry.geometry) {
        // For GeoJSON geometries, calculate bounds
        const bounds = L.geoJSON(selectedGeometry.geometry as any).getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds);
        }
      }
    }
  }, [selectedGeometry, map]);

  return null;
}

/**
 * Component to handle map click events
 */
function MapClickHandler({ onMapClick }: { onMapClick: (e: L.LeafletMouseEvent) => void }) {
  const map = useMap();

  useEffect(() => {
    map.on('click', onMapClick);
    return () => {
      map.off('click', onMapClick);
    };
  }, [map, onMapClick]);

  return null;
}

/**
 * MapView component using React Leaflet
 * Integrates with the message bus for cross-tab selection synchronization
 */
export function MapView({ features = [] }: MapViewProps) {
  const {
    selectedGeometry,
    highlightedGeometry,
    selectGeometry,
    highlightGeometry,
    clearSelection,
    isSupported,
  } = useMapSelection();

  const mapRef = useRef<L.Map | null>(null);

  // Handle map click to select geometry
  const handleMapClick = useCallback((e: L.LeafletMouseEvent) => {
    const { lat, lng } = e.latlng;
    selectGeometry({ lat, lon: lng }, 'point');
  }, [selectGeometry]);

  // Render markers for point features
  const renderPointFeature = (
    feature: { id: string; geometry: GeometryData; properties?: Record<string, unknown> },
    index: number
  ) => {
    if ('lat' in feature.geometry && 'lon' in feature.geometry) {
      const isSelected =
        selectedGeometry?.geometry &&
        geometriesMatch(selectedGeometry.geometry, feature.geometry);
      const isHighlighted =
        highlightedGeometry?.geometry &&
        geometriesMatch(highlightedGeometry.geometry, feature.geometry);
      
      // Debug logging
      if (selectedGeometry?.geometry || highlightedGeometry?.geometry) {
        console.log('[MapView] Checking feature:', feature.geometry, 'against selected:', selectedGeometry?.geometry, 'highlighted:', highlightedGeometry?.geometry);
        console.log('[MapView] isSelected:', isSelected, 'isHighlighted:', isHighlighted);
      }

      return (
        <Marker
          key={feature.id || index}
          position={[feature.geometry.lat, feature.geometry.lon]}
          eventHandlers={{
            click: () => {
              selectGeometry(feature.geometry, 'point', feature.properties);
            },
            mouseover: () => {
              highlightGeometry(feature.geometry, 'point', feature.properties);
            },
            mouseout: () => {
              // Optionally clear highlight on mouseout
            },
          }}
        >
          {isSelected && (
            <div
              style={{
                position: 'absolute',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: 'blue',
                border: '2px solid white',
                zIndex: 1000,
              }}
            />
          )}
          {isHighlighted && !isSelected && (
            <div
              style={{
                position: 'absolute',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: 'yellow',
                border: '2px solid white',
                zIndex: 999,
              }}
            />
          )}
        </Marker>
      );
    }
    return null;
  };

  // Render polygons for polygon features
  const renderPolygonFeature = (
    feature: { id: string; geometry: GeometryData; properties?: Record<string, unknown> },
    index: number
  ) => {
    if ('type' in feature.geometry && feature.geometry.type === 'Polygon') {
      const coordinates = feature.geometry.coordinates[0].map((coord: number[]) => [
        coord[1],
        coord[0],
      ]) as [number, number][];

      const isSelected =
        selectedGeometry?.geometry &&
        geometriesMatch(selectedGeometry.geometry, feature.geometry);
      const isHighlighted =
        highlightedGeometry?.geometry &&
        geometriesMatch(highlightedGeometry.geometry, feature.geometry);

      return (
        <Polygon
          key={feature.id || index}
          positions={coordinates}
          pathOptions={{
            color: isSelected ? 'blue' : isHighlighted ? 'yellow' : 'green',
            fillColor: isSelected ? 'blue' : isHighlighted ? 'yellow' : 'green',
            fillOpacity: isSelected ? 0.5 : isHighlighted ? 0.3 : 0.2,
            weight: isSelected ? 3 : isHighlighted ? 2 : 1,
          }}
          eventHandlers={{
            click: () => {
              selectGeometry(feature.geometry, 'polygon', feature.properties);
            },
            mouseover: () => {
              highlightGeometry(feature.geometry, 'polygon', feature.properties);
            },
          }}
        />
      );
    }
    return null;
  };

  if (!isSupported) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>BroadcastChannel API is not supported in this browser.</p>
        <p>Multi-tab synchronization will not work.</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <MapContainer
        center={[51.505, -0.09]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapClick={handleMapClick} />
        <MapUpdater />
        {features.map((feature, index) => {
          if (feature.geometryType === 'point') {
            return renderPointFeature(feature, index);
          } else if (feature.geometryType === 'polygon') {
            return renderPolygonFeature(feature, index);
          }
          return null;
        })}
      </MapContainer>
      {selectedGeometry && (
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'white',
            padding: '10px',
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            zIndex: 1000,
          }}
        >
          <p>
            <strong>Selected:</strong> {selectedGeometry.geometryType}
          </p>
          <button onClick={clearSelection}>Clear Selection</button>
        </div>
      )}
    </div>
  );
}

