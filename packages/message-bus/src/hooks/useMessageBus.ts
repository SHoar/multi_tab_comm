import { useEffect, useRef, useCallback } from 'react';
import { BroadcastChannelBus } from '../BroadcastChannelBus';
import type { Message, MessageHandler, BroadcastChannelBusOptions } from '../types';

/**
 * React hook for using the BroadcastChannelBus
 * Manages the bus lifecycle and provides publish/subscribe functionality
 */
export function useMessageBus(options?: BroadcastChannelBusOptions) {
  const busRef = useRef<BroadcastChannelBus | null>(null);
  const initializedRef = useRef(false);

  // Initialize the bus once synchronously
  if (!initializedRef.current) {
    console.log('[useMessageBus] Initializing BroadcastChannelBus with channel:', options?.channelName || 'multi-tab-selection-sync');
    busRef.current = new BroadcastChannelBus(options);
    initializedRef.current = true;
    
    // Verify channel was created
    if (busRef.current && !busRef.current.isReady()) {
      console.error('[useMessageBus] BroadcastChannel failed to initialize. isSupported:', BroadcastChannelBus.isSupported());
    } else {
      console.log('[useMessageBus] BroadcastChannel initialized successfully');
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      console.log('[useMessageBus] Cleaning up BroadcastChannelBus');
      busRef.current?.close();
      busRef.current = null;
      initializedRef.current = false;
    };
  }, []);

  const subscribe = useCallback(
    (handler: MessageHandler) => {
      const bus = busRef.current;
      if (!bus) {
        console.warn('[useMessageBus] Cannot subscribe: bus not initialized');
        return () => {};
      }
      if (!bus.isReady()) {
        console.warn('[useMessageBus] Cannot subscribe: channel not ready');
        return () => {};
      }
      console.log('[useMessageBus] Subscribing handler to bus, channel:', bus.getChannelName());
      const unsubscribe = bus.subscribe(handler);
      console.log('[useMessageBus] Subscription successful');
      return unsubscribe;
    },
    []
  );

  const publish = useCallback(
    (message: Message) => {
      const bus = busRef.current;
      if (!bus) {
        console.warn('[useMessageBus] Cannot publish: bus not initialized');
        return;
      }
      if (!bus.isReady()) {
        console.warn('[useMessageBus] Cannot publish: channel not ready. Channel name:', bus.getChannelName());
        return;
      }
      bus.publish(message);
    },
    []
  );

  const isSupported = BroadcastChannelBus.isSupported();
  const isReady = busRef.current?.isReady() ?? false;

  return {
    bus: busRef.current,
    subscribe,
    publish,
    isSupported,
    isReady,
  };
}

