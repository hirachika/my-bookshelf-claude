import { writable } from 'svelte/store';

export type View =
  | { name: 'shelf' }
  | { name: 'add' }
  | { name: 'edit'; bookId: string }
  | { name: 'stats' }
  | { name: 'memos' };

export const currentView = writable<View>({ name: 'shelf' });
