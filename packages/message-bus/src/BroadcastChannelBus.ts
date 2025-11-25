import type { Message, MessageHandler, BroadcastChannelBusOptions } from './types';

/**
 * BroadcastChannelBus - A lightweight message bus using the Broadcast Channel API
 * for browser-native multi-tab communication
 */
export class BroadcastChannelBus {
  private channel: BroadcastChannel | null = null;
  private channelName: string;
  private handlers: Set<MessageHandler> = new Set();
  private onError?: (error: Error) => void;
  private useLocalStorage: boolean = false;
  private storageKey: string;

  constructor(options: BroadcastChannelBusOptions = {}) {
    this.channelName = options.channelName || 'multi-tab-selection-sync';
    this.storageKey = `message-bus-${this.channelName}`;
    this.onError = options.onError;

    console.log(`[BroadcastChannelBus] Constructor called for channel: ${this.channelName}`);
    console.log(`[BroadcastChannelBus] BroadcastChannel available: ${typeof BroadcastChannel !== 'undefined'}`);

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        console.log(`[BroadcastChannelBus] Creating BroadcastChannel instance...`);
        this.channel = new BroadcastChannel(this.channelName);
        console.log(`[BroadcastChannelBus] BroadcastChannel created successfully`);
        
        this.channel.addEventListener('message', this.handleMessage.bind(this));
        this.channel.addEventListener('messageerror', this.handleError.bind(this));
        console.log(`[BroadcastChannelBus] Event listeners attached`);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        console.error('[BroadcastChannelBus] Failed to create BroadcastChannel:', err);
        this.onError?.(err);
        this.channel = null;
        // Fallback to localStorage
        this.setupLocalStorageFallback();
      }
    } else {
      console.warn('[BroadcastChannelBus] BroadcastChannel API is not supported in this browser');
      this.channel = null;
      // Fallback to localStorage
      this.setupLocalStorageFallback();
    }

    // Also set up localStorage as a fallback for cross-origin communication
    // This allows communication even when tabs are on different ports
    if (!this.channel) {
      this.setupLocalStorageFallback();
    } else {
      // Set up localStorage as additional fallback for cross-origin
      this.setupLocalStorageFallback();
    }
  }

  private setupLocalStorageFallback(): void {
    if (typeof window === 'undefined' || typeof Storage === 'undefined') {
      return;
    }

    console.log(`[BroadcastChannelBus] Setting up localStorage fallback with key: ${this.storageKey}`);
    this.useLocalStorage = true;

    // Listen for storage events (fires in other tabs/windows)
    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key === this.storageKey && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as { message: Message; timestamp: number };
          const message = parsed.message;
          console.log(`[BroadcastChannelBus] Received message via localStorage:`, message);
          this.handleMessage({ data: message } as MessageEvent<Message>);
        } catch (error) {
          console.error('[BroadcastChannelBus] Error parsing localStorage message:', error);
        }
      }
    });

    // Also listen for custom events (for same-tab communication)
    window.addEventListener('message-bus-event', ((e: CustomEvent) => {
      if (e.detail && e.detail.key === this.storageKey) {
        try {
          const parsed = JSON.parse(e.detail.value) as { message: Message; timestamp: number };
          const message = parsed.message;
          console.log(`[BroadcastChannelBus] Received message via custom event:`, message);
          this.handleMessage({ data: message } as MessageEvent<Message>);
        } catch (error) {
          console.error('[BroadcastChannelBus] Error parsing custom event message:', error);
        }
      }
    }) as EventListener);
  }

  /**
   * Subscribe to messages from the broadcast channel
   */
  subscribe(handler: MessageHandler): () => void {
    console.log(`[BroadcastChannelBus] Adding handler. Total handlers: ${this.handlers.size + 1}`);
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
      console.log(`[BroadcastChannelBus] Removed handler. Total handlers: ${this.handlers.size}`);
    };
  }

  /**
   * Publish a message to all tabs listening on this channel
   */
  publish(message: Message): void {
    // Try BroadcastChannel first (same origin only)
    if (this.channel) {
      try {
        console.log(`[MessageBus] Publishing ${message.type} from ${message.payload.source} on BroadcastChannel "${this.channelName}":`, message.payload);
        this.channel.postMessage(message);
        console.log(`[MessageBus] Message posted via BroadcastChannel`);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        this.onError?.(err);
        console.error('[MessageBus] Failed to publish via BroadcastChannel:', err);
      }
    }

    // Also publish via localStorage for cross-origin support
    if (this.useLocalStorage && typeof window !== 'undefined' && typeof Storage !== 'undefined') {
      try {
        const messageStr = JSON.stringify(message);
        // Use a timestamp to ensure the storage event fires
        const storageValue = JSON.stringify({
          message,
          timestamp: Date.now(),
        });
        
        // Store in localStorage (triggers storage event in other tabs)
        localStorage.setItem(this.storageKey, storageValue);
        
        // Also dispatch custom event for same-tab listeners
        window.dispatchEvent(new CustomEvent('message-bus-event', {
          detail: { key: this.storageKey, value: storageValue }
        }));
        
        console.log(`[MessageBus] Message posted via localStorage fallback`);
        
        // Clean up after a short delay to allow other tabs to read it
        setTimeout(() => {
          localStorage.removeItem(this.storageKey);
        }, 100);
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        console.error('[MessageBus] Failed to publish via localStorage:', err);
      }
    }

    if (!this.channel && !this.useLocalStorage) {
      console.warn('[MessageBus] No communication method available. Message not sent.');
    }
  }

  /**
   * Close the broadcast channel and clean up resources
   */
  close(): void {
    if (this.channel) {
      this.channel.removeEventListener('message', this.handleMessage.bind(this));
      this.channel.removeEventListener('messageerror', this.handleError.bind(this));
      this.channel.close();
      this.channel = null;
    }
    this.handlers.clear();
  }

  /**
   * Check if the BroadcastChannel API is supported
   */
  static isSupported(): boolean {
    return typeof BroadcastChannel !== 'undefined';
  }

  /**
   * Check if the channel is ready to use
   */
  isReady(): boolean {
    return this.channel !== null || this.useLocalStorage;
  }

  /**
   * Get the channel name
   */
  getChannelName(): string {
    return this.channelName;
  }

  private handleMessage(event: MessageEvent<Message>): void {
    try {
      const message = event.data;
      console.log(`[MessageBus] handleMessage called on channel "${this.channelName}", handlers: ${this.handlers.size}`);
      console.log(`[MessageBus] Message data:`, message);
      
      // Validate message structure
      if (message && message.type && message.payload) {
        console.log(`[MessageBus] Received ${message.type} from ${message.payload.source} on channel "${this.channelName}":`, message.payload);
        console.log(`[MessageBus] Calling ${this.handlers.size} handler(s)...`);
        const handlersArray = Array.from(this.handlers);
        handlersArray.forEach((handler, index) => {
          try {
            console.log(`[MessageBus] Calling handler ${index + 1}/${handlersArray.length}`);
            handler(message);
            console.log(`[MessageBus] Handler ${index + 1} completed`);
          } catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            this.onError?.(err);
            console.error(`[MessageBus] Error in handler ${index + 1}:`, err);
          }
        });
      } else {
        console.warn(`[MessageBus] Invalid message structure:`, message);
      }
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this.onError?.(err);
      console.error('[MessageBus] Error handling message:', err);
    }
  }

  private handleError(event: MessageEvent): void {
    const error = new Error('Message error received from broadcast channel');
    this.onError?.(error);
    console.error('BroadcastChannel message error:', event);
  }
}

