<script lang="ts">
  import { books } from '../store';
  import { currentView } from '../view';

  const time = (iso: string | undefined) => (iso ? new Date(iso).getTime() : NaN);

  /** 本棚と同じ並び(読了年月の新しい順)で本をたどる */
  function byFinished(a: { finishDate?: string; createdAt: string }, b: { finishDate?: string; createdAt: string }) {
    const ta = time(a.finishDate);
    const tb = time(b.finishDate);
    const aHas = !Number.isNaN(ta);
    const bHas = !Number.isNaN(tb);
    if (aHas && bHas && ta !== tb) return tb - ta;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return time(b.createdAt) - time(a.createdAt);
  }

  $: rows = [...$books]
    .filter((b) => b.memos.length > 0)
    .sort(byFinished)
    .flatMap((book) =>
      [...book.memos]
        // 本ごとにページ順。ページ未指定は末尾
        .sort((m, n) => {
          if (m.page === undefined && n.page === undefined) return 0;
          if (m.page === undefined) return 1;
          if (n.page === undefined) return -1;
          return m.page - n.page;
        })
        .map((memo) => ({ bookId: book.id, bookTitle: book.title, memo })),
    );

  $: bookCount = new Set(rows.map((r) => r.bookId)).size;

  function openBook(bookId: string) {
    currentView.set({ name: 'edit', bookId });
  }
</script>

<section class="memos">
  <div class="head">
    <h2>メモ</h2>
    {#if rows.length > 0}
      <span class="sub">{rows.length}件 ・ {bookCount}冊</span>
    {/if}
  </div>

  {#if rows.length === 0}
    <div class="card empty">
      <p>まだメモがありません。本の編集画面からページ番号付きのメモを追加できます。</p>
    </div>
  {:else}
    <div class="card table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col" class="col-title">本のタイトル</th>
            <th scope="col" class="col-page">ページ番号</th>
            <th scope="col">メモの内容</th>
          </tr>
        </thead>
        <tbody>
          {#each rows as row (row.memo.id)}
            <tr>
              <td class="col-title">
                <button type="button" class="title-link" on:click={() => openBook(row.bookId)}>
                  {row.bookTitle}
                </button>
              </td>
              <td class="col-page">{row.memo.page !== undefined ? `p.${row.memo.page}` : '-'}</td>
              <td class="memo-text">{row.memo.text}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>

<style>
  .memos {
    margin-top: 1.25rem;
  }
  .head {
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
    margin-bottom: 0.9rem;
  }
  .head h2 {
    margin: 0;
  }
  .sub {
    font-size: 0.8rem;
    color: var(--color-text-muted);
  }
  .empty {
    padding: 2.5rem 1rem;
    text-align: center;
    color: var(--color-text-muted);
  }
  /* 狭い画面では表だけを横スクロールさせ、ページ全体は横に伸ばさない */
  .table-wrap {
    overflow-x: auto;
    padding: 0.25rem;
  }
  table {
    width: 100%;
    min-width: 520px;
    border-collapse: collapse;
    font-size: 0.9rem;
  }
  th,
  td {
    text-align: left;
    vertical-align: top;
    padding: 0.6rem 0.7rem;
    border-bottom: 1px solid var(--color-border);
  }
  th {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--color-text-muted);
    white-space: nowrap;
  }
  tbody tr:last-child td {
    border-bottom: none;
  }
  .col-title {
    width: 30%;
  }
  .col-page {
    width: 5.5rem;
    white-space: nowrap;
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
  }
  .title-link {
    background: none;
    border: none;
    padding: 0;
    text-align: left;
    color: var(--color-primary);
    font-size: inherit;
    font-family: inherit;
    line-height: 1.4;
  }
  .title-link:hover {
    text-decoration: underline;
  }
  .memo-text {
    white-space: pre-wrap;
  }
</style>
