/**
 * Type definitions for the Broadcast Channel message bus
 */

export type MessageType = 'SELECTION_CHANGED' | 'HIGHLIGHT_CHANGED';

export type GeometryType = 'point' | 'polygon' | 'linestring';

export type SourceType = 'map' | 'table';

/**
 * Point geometry representation
 */
export interface PointGeometry {
  lat: number;
  lon: number;
}

/**
 * GeoJSON geometry types
 */
export type GeoJSONGeometry =
  | GeoJSON.Point
  | GeoJSON.Polygon
  | GeoJSON.LineString
  | GeoJSON.MultiPoint
  | GeoJSON.MultiPolygon
  | GeoJSON.MultiLineString;

/**
 * Union type for geometry data
 */
export type GeometryData = PointGeometry | GeoJSONGeometry;

/**
 * Message payload for selection/highlight events
 */
export interface SelectionPayload {
  geometry: GeometryData;
  geometryType: GeometryType;
  source: SourceType;
  timestamp: number;
  // Optional metadata for additional context
  metadata?: Record<string, unknown>;
}

/**
 * Message structure sent over the broadcast channel
 */
export interface Message {
  type: MessageType;
  payload: SelectionPayload;
}

/**
 * Callback function type for message handlers
 */
export type MessageHandler = (message: Message) => void;

/**
 * Options for creating a BroadcastChannelBus instance
 */
export interface BroadcastChannelBusOptions {
  channelName?: string;
  onError?: (error: Error) => void;
}

