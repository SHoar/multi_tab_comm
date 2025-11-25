import { BroadcastChannelBus } from '@multi-tab-comm/message-bus';

/**
 * Shared message bus instance for the map view
 */
export const messageBus = new BroadcastChannelBus({
  channelName: 'multi-tab-selection-sync',
  onError: (error) => {
    console.error('Map view message bus error:', error);
  },
});

