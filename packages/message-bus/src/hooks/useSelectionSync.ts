import { useEffect, useCallback } from 'react';
import { useMessageBus } from './useMessageBus';
import type {
  Message,
  MessageType,
  GeometryData,
  GeometryType,
  SourceType,
  SelectionPayload,
} from '../types';

export interface UseSelectionSyncOptions {
  source: SourceType;
  onSelectionChanged?: (payload: SelectionPayload) => void;
  onHighlightChanged?: (payload: SelectionPayload) => void;
  channelName?: string;
  // Ignore messages from the same source to prevent feedback loops
  ignoreOwnMessages?: boolean;
}

/**
 * Higher-level hook for selection synchronization
 * Handles both publishing and subscribing to selection events
 */
export function useSelectionSync(options: UseSelectionSyncOptions) {
  const { source, onSelectionChanged, onHighlightChanged, channelName, ignoreOwnMessages = true } =
    options;

  const { subscribe, publish, isSupported } = useMessageBus({ channelName });

  // Subscribe to incoming messages
  useEffect(() => {
    if (!isSupported) {
      console.warn('[SelectionSync] BroadcastChannel is not supported. Selection sync will not work.');
      return;
    }

    console.log(`[SelectionSync] Setting up subscription for ${source}...`);
    
    const unsubscribe = subscribe((message: Message) => {
      console.log(`[SelectionSync] Message received in ${source}:`, message);
      
      // Ignore messages from the same source if configured
      if (ignoreOwnMessages && message.payload.source === source) {
        console.log(`[SelectionSync] Ignoring own message from ${source}`);
        return;
      }

      try {
        if (message.type === 'SELECTION_CHANGED') {
          console.log(`[SelectionSync] Calling onSelectionChanged for ${source} with payload:`, message.payload);
          onSelectionChanged?.(message.payload);
        } else if (message.type === 'HIGHLIGHT_CHANGED') {
          console.log(`[SelectionSync] Calling onHighlightChanged for ${source} with payload:`, message.payload);
          onHighlightChanged?.(message.payload);
        } else {
          console.warn(`[SelectionSync] Unknown message type: ${message.type}`);
        }
      } catch (error) {
        console.error('[SelectionSync] Error handling selection sync message:', error);
      }
    });

    console.log(`[SelectionSync] Subscription set up for ${source}`);

    return () => {
      console.log(`[SelectionSync] Cleaning up subscription for ${source}`);
      unsubscribe();
    };
  }, [subscribe, source, onSelectionChanged, onHighlightChanged, ignoreOwnMessages, isSupported]);

  // Publish selection changed event
  const publishSelection = useCallback(
    (
      geometry: GeometryData,
      geometryType: GeometryType,
      metadata?: Record<string, unknown>
    ) => {
      if (!isSupported) {
        console.warn('[SelectionSync] BroadcastChannel not supported, not publishing');
        return;
      }

      const message: Message = {
        type: 'SELECTION_CHANGED',
        payload: {
          geometry,
          geometryType,
          source,
          timestamp: Date.now(),
          metadata,
        },
      };
      publish(message);
    },
    [publish, source, isSupported]
  );

  // Publish highlight changed event
  const publishHighlight = useCallback(
    (
      geometry: GeometryData,
      geometryType: GeometryType,
      metadata?: Record<string, unknown>
    ) => {
      if (!isSupported) {
        console.warn('[SelectionSync] BroadcastChannel not supported, not publishing');
        return;
      }

      const message: Message = {
        type: 'HIGHLIGHT_CHANGED',
        payload: {
          geometry,
          geometryType,
          source,
          timestamp: Date.now(),
          metadata,
        },
      };
      publish(message);
    },
    [publish, source, isSupported]
  );

  return {
    publishSelection,
    publishHighlight,
    isSupported,
  };
}

