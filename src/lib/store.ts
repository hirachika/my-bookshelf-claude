import { writable, derived } from 'svelte/store';
import type { Book, NewBookInput } from './types';
import { generateId } from './id';

const STORAGE_KEY = 'my-bookshelf:books';

/** 読了年月は日を持たせず、当月1日として記録する */
function currentMonthIso(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

/** memos を持たずに保存された既存データを読み込めるようにする */
function migrate(stored: unknown): Book[] {
  if (!Array.isArray(stored)) return [];
  return stored.map((raw) => {
    const book = (raw ?? {}) as Book;
    return { ...book, memos: Array.isArray(book.memos) ? book.memos : [] };
  });
}

function loadBooks(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return migrate(JSON.parse(raw));
  } catch {
    return [];
  }
}

function createBooksStore() {
  const { subscribe, update, set } = writable<Book[]>(loadBooks());

  subscribe((books) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch {
      // localStorage unavailable (e.g. private mode quota) — ignore
    }
  });

  function addBook(input: NewBookInput) {
    const now = new Date().toISOString();
    const book: Book = {
      id: generateId(),
      title: input.title,
      author: input.author,
      coverUrl: input.coverUrl,
      status: input.status ?? '未読',
      rating: input.rating ?? 0,
      tags: input.tags ?? [],
      review: input.review?.trim() || undefined,
      memos: input.memos ?? [],
      finishDate: input.finishDate,
      createdAt: now,
    };
    if (book.status === '読了' && !book.finishDate) {
      book.finishDate = currentMonthIso();
    }
    if (book.status !== '未読') {
      book.startDate = now;
    }
    update((books) => [book, ...books]);
    return book.id;
  }

  function updateBook(id: string, patch: Partial<Book>) {
    update((books) =>
      books.map((b) => {
        if (b.id !== id) return b;
        const next = { ...b, ...patch };
        // patchで明示指定された値を上書きしないよう、判定はマージ後の値で行う
        if (next.status === '読書中' && !next.startDate) {
          next.startDate = new Date().toISOString();
        }
        if (next.status === '読了' && !next.finishDate) {
          next.finishDate = currentMonthIso();
        }
        return next;
      }),
    );
  }

  function deleteBook(id: string) {
    update((books) => books.filter((b) => b.id !== id));
  }

  return { subscribe, set, addBook, updateBook, deleteBook };
}

export const books = createBooksStore();

export const allTags = derived(books, ($books) => {
  const tagSet = new Set<string>();
  for (const b of $books) {
    for (const t of b.tags) tagSet.add(t);
  }
  return Array.from(tagSet).sort();
});
