export type BookStatus = '未読' | '読書中' | '読了' | '挫折';

/** 読書中に書き留めるメモ。ページ番号は任意 */
export interface Memo {
  id: string;
  date: string; // ISO date string
  page?: number;
  text: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  status: BookStatus;
  rating: number; // 0-5
  tags: string[];
  /** 感想(1冊につき1つ) */
  review?: string;
  /** ページ番号付きのメモ(複数) */
  memos: Memo[];
  startDate?: string;
  /** 読了年月。日付は使わずその月の1日で保持する */
  finishDate?: string;
  createdAt: string;
}

export type NewBookInput = Pick<Book, 'title' | 'author'> &
  Partial<
    Pick<Book, 'coverUrl' | 'status' | 'tags' | 'finishDate' | 'review' | 'rating' | 'memos'>
  >;
