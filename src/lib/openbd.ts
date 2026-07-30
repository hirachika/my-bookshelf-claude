export interface BookSearchResult {
  id: string;
  isbn: string;
  title: string;
  author: string;
  coverUrl?: string;
  publisher?: string;
  publishedDate?: string;
}

export interface SearchOutcome {
  results: BookSearchResult[];
  notFound: string[];
}

interface OpenBdItem {
  summary?: {
    isbn?: string;
    title?: string;
    volume?: string;
    series?: string;
    publisher?: string;
    pubdate?: string;
    cover?: string;
    author?: string;
  };
}

/** ハイフンや空白を除去し、末尾のXを大文字に揃える */
export function normalizeIsbn(input: string): string {
  return input.replace(/[-\s‐―ー]/g, '').toUpperCase();
}

export function isValidIsbn(isbn: string): boolean {
  return /^\d{9}[\dX]$/.test(isbn) || /^\d{13}$/.test(isbn);
}

/** カンマ・空白・改行区切りの入力を正規化済みISBNの配列にする */
export function parseIsbnList(input: string): string[] {
  const tokens = input
    .split(/[,、\s]+/)
    .map((t) => normalizeIsbn(t))
    .filter(Boolean);
  return Array.from(new Set(tokens));
}

/** openBDの "村上,春樹,1949- 酒井,昭伸,1956-" 形式を "村上 春樹, 酒井 昭伸" に整形 */
function formatAuthor(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((person) =>
      person
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part && !/^\d{4}-?\d{0,4}$/.test(part))
        .join(' '),
    )
    .filter(Boolean)
    .join(', ');
}

/** "201907" / "20190701" / "2019" を "2019年7月" のように整形 */
function formatPubdate(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 6) {
    return `${digits.slice(0, 4)}年${Number(digits.slice(4, 6))}月`;
  }
  if (digits.length === 4) return `${digits}年`;
  return raw;
}

function buildTitle(summary: NonNullable<OpenBdItem['summary']>): string {
  const parts = [summary.title?.trim()].filter(Boolean) as string[];
  if (summary.volume?.trim()) parts.push(summary.volume.trim());
  return parts.join(' ');
}

export async function searchByIsbn(input: string): Promise<SearchOutcome> {
  const isbns = parseIsbnList(input);
  if (isbns.length === 0) {
    throw new Error('ISBNを入力してください。');
  }
  const invalid = isbns.filter((i) => !isValidIsbn(i));
  if (invalid.length > 0) {
    throw new Error(`ISBNの桁数が正しくありません: ${invalid.join(', ')}`);
  }

  const res = await fetch(`https://api.openbd.jp/v1/get?isbn=${isbns.join(',')}`);
  if (!res.ok) {
    throw new Error(`検索に失敗しました (${res.status})`);
  }
  const data = (await res.json()) as (OpenBdItem | null)[];

  const results: BookSearchResult[] = [];
  const notFound: string[] = [];

  data.forEach((item, index) => {
    const requested = isbns[index];
    const summary = item?.summary;
    if (!item || !summary?.title) {
      notFound.push(requested);
      return;
    }
    const cover = summary.cover?.trim();
    results.push({
      id: summary.isbn || requested,
      isbn: summary.isbn || requested,
      title: buildTitle(summary),
      author: formatAuthor(summary.author),
      coverUrl: cover ? cover : undefined,
      publisher: summary.publisher?.trim() || undefined,
      publishedDate: formatPubdate(summary.pubdate),
    });
  });

  return { results, notFound };
}
