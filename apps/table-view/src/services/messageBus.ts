import { BroadcastChannelBus } from '@multi-tab-comm/message-bus';

/**
 * Shared message bus instance for the table view
 */
export const messageBus = new BroadcastChannelBus({
  channelName: 'multi-tab-selection-sync',
  onError: (error) => {
    console.error('Table view message bus error:', error);
  },
});

