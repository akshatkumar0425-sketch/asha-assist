import { blink } from './blink';

const OFFLINE_QUEUE_KEY = 'asha_offline_queue';

interface QueueItem {
  id: string;
  table: string;
  data: any;
  action: 'create' | 'update' | 'delete';
}

export const syncOfflineData = async () => {
  if (!navigator.onLine) return;

  const queueStr = localStorage.getItem(OFFLINE_QUEUE_KEY);
  if (!queueStr) return;

  const queue: QueueItem[] = JSON.parse(queueStr);
  if (queue.length === 0) return;

  console.log(`Syncing ${queue.length} offline records...`);

  const failedItems: QueueItem[] = [];

  for (const item of queue) {
    try {
      const table = (blink.db as any)[item.table];
      if (item.action === 'create') {
        await table.create(item.data);
      } else if (item.action === 'update') {
        await table.update(item.id, item.data);
      } else if (item.action === 'delete') {
        await table.delete(item.id);
      }
    } catch (err) {
      console.error(`Failed to sync item ${item.id}`, err);
      failedItems.push(item);
    }
  }

  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(failedItems));
};

export const addToOfflineQueue = (item: QueueItem) => {
  const queueStr = localStorage.getItem(OFFLINE_QUEUE_KEY);
  const queue: QueueItem[] = queueStr ? JSON.parse(queueStr) : [];
  queue.push(item);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
};

// Listen for online status
if (typeof window !== 'undefined') {
  window.addEventListener('online', syncOfflineData);
}
