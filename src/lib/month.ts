/**
 * 読了年月は「年と月」だけを扱う。保存時はその月の1日(ローカル時刻)のISO文字列にし、
 * 読み出しは常にローカルのgetFullYear/getMonthで行うことで表示と集計をずらさない。
 */

/** ISO文字列 → <input type="month"> 用の "YYYY-MM" */
export function toMonthInput(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** "YYYY-MM" → その月の1日(ローカル)のISO文字列 */
export function fromMonthInput(value: string): string | undefined {
  const m = /^(\d{4})-(\d{2})$/.exec(value.trim());
  if (!m) return undefined;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return undefined;
  return new Date(year, month - 1, 1).toISOString();
}

/** ISO文字列 → "2026年4月" */
export function formatMonth(iso: string | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getFullYear()}年${d.getMonth() + 1}月`;
}

/** 現在の年月を "YYYY-MM" で返す */
export function currentMonthInput(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
