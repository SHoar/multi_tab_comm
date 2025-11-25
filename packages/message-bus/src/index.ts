/**
 * Multi-Tab Message Bus Library
 * A lightweight message bus using the Broadcast Channel API for browser-native multi-tab communication
 */

export { BroadcastChannelBus } from './BroadcastChannelBus';
export { useMessageBus } from './hooks/useMessageBus';
export { useSelectionSync } from './hooks/useSelectionSync';

export type {
  Message,
  MessageType,
  MessageHandler,
  GeometryType,
  SourceType,
  GeometryData,
  PointGeometry,
  GeoJSONGeometry,
  SelectionPayload,
  BroadcastChannelBusOptions,
} from './types';

export type { UseSelectionSyncOptions } from './hooks/useSelectionSync';

