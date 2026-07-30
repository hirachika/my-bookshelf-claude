<script lang="ts">
  import { books, allTags } from '../store';
  import type { Book, BookStatus } from '../types';
  import BookCard from './BookCard.svelte';

  let search = '';
  let statusFilter: BookStatus | 'すべて' = 'すべて';
  let tagFilter = 'すべて';
  let sortKey: 'finished' | 'rating' = 'finished';

  const time = (iso: string | undefined) => (iso ? new Date(iso).getTime() : NaN);

  /** 読了年月の新しい順。読了年月がない本(未読・読書中・挫折)は末尾に登録順で並べる */
  function byFinished(a: Book, b: Book) {
    const ta = time(a.finishDate);
    const tb = time(b.finishDate);
    const aHas = !Number.isNaN(ta);
    const bHas = !Number.isNaN(tb);
    if (aHas && bHas && ta !== tb) return tb - ta;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return time(b.createdAt) - time(a.createdAt);
  }

  $: filtered = $books
    .filter((b) => (statusFilter === 'すべて' ? true : b.status === statusFilter))
    .filter((b) => (tagFilter === 'すべて' ? true : b.tags.includes(tagFilter)))
    .filter((b) => {
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      // 評価順でも同評価内は読了順にして並びを安定させる
      if (sortKey === 'rating' && b.rating !== a.rating) return b.rating - a.rating;
      return byFinished(a, b);
    });
</script>

<section>
  <div class="toolbar">
    <input
      type="search"
      placeholder="タイトル・著者・タグで検索"
      bind:value={search}
      class="search"
    />
    <select bind:value={statusFilter}>
      <option value="すべて">すべてのステータス</option>
      <option value="未読">未読</option>
      <option value="読書中">読書中</option>
      <option value="読了">読了</option>
      <option value="挫折">挫折</option>
    </select>
    <select bind:value={tagFilter}>
      <option value="すべて">すべてのタグ</option>
      {#each $allTags as tag}
        <option value={tag}>{tag}</option>
      {/each}
    </select>
    <select bind:value={sortKey}>
      <option value="finished">読了順</option>
      <option value="rating">評価順</option>
    </select>
  </div>

  {#if $books.length === 0}
    <div class="empty card">
      <p>まだ本が登録されていません。「+ 本を追加」から最初の1冊を登録しましょう。</p>
    </div>
  {:else if filtered.length === 0}
    <div class="empty card">
      <p>条件に一致する本が見つかりませんでした。</p>
    </div>
  {:else}
    <div class="grid">
      {#each filtered as book (book.id)}
        <BookCard {book} />
      {/each}
    </div>
  {/if}
</section>

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin: 1.25rem 0;
  }
  .search {
    flex: 1 1 220px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1rem;
  }
  .empty {
    padding: 2.5rem 1rem;
    text-align: center;
    color: var(--color-text-muted);
  }
</style>
