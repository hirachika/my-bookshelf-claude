<script lang="ts">
  import { books } from '../store';
  import { currentView } from '../view';
  import type { BookStatus, Memo } from '../types';
  import { generateId } from '../id';
  import { searchByIsbn, type BookSearchResult } from '../openbd';
  import { toMonthInput, fromMonthInput, currentMonthInput } from '../month';
  import BookCover from './BookCover.svelte';
  import StarRating from './StarRating.svelte';

  export let bookId: string | undefined = undefined;

  const existing = bookId ? $books.find((b) => b.id === bookId) : undefined;

  let title = existing?.title ?? '';
  let author = existing?.author ?? '';
  let coverUrl = existing?.coverUrl ?? '';
  let status: BookStatus = existing?.status ?? '未読';
  let tagsText = existing?.tags.join(', ') ?? '';
  let finishMonth = toMonthInput(existing?.finishDate);
  let review = existing?.review ?? '';
  let rating = existing?.rating ?? 0;
  let memos: Memo[] = existing?.memos ? [...existing.memos] : [];

  let memoText = '';
  /** ページ番号は全角入力を受け取れるよう文字列で保持する */
  let memoPage = '';
  let composingPage = false;

  $: canRate = status !== '挫折';

  /** 全角数字を半角に直し、数字以外を捨てる */
  function normalizePageInput(value: string): string {
    return value
      .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      .replace(/\D/g, '');
  }

  function applyPageNormalize() {
    const normalized = normalizePageInput(memoPage);
    if (normalized !== memoPage) memoPage = normalized;
  }

  /** IMEの変換中に値を書き換えると入力が壊れるので、確定後にだけ正規化する */
  function onPageInput() {
    if (!composingPage) applyPageNormalize();
  }

  function onPageCompositionEnd() {
    composingPage = false;
    applyPageNormalize();
  }

  function addMemo() {
    const text = memoText.trim();
    if (!text) return;
    const digits = normalizePageInput(memoPage);
    const page = digits === '' ? undefined : Number(digits);
    // 新しいメモを先頭に積む
    memos = [{ id: generateId(), date: new Date().toISOString(), page, text }, ...memos];
    memoText = '';
    memoPage = '';
  }

  function removeMemo(id: string) {
    memos = memos.filter((m) => m.id !== id);
  }

  /** フォーム内なのでEnterで本の保存が走らないようにし、メモ追加に割り当てる */
  function onMemoKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addMemo();
    }
  }

  function formatMemoDate(iso: string) {
    return new Date(iso).toLocaleDateString('ja-JP');
  }

  // 読了に切り替えたとき、未入力なら当月を初期値にする
  $: if (status === '読了' && !finishMonth) {
    finishMonth = currentMonthInput();
  }

  let titleError = '';

  let searchIsbn = '';
  let searching = false;
  let searchError = '';
  let searchNotice = '';
  let searchResults: BookSearchResult[] = [];
  let selectedResultId = '';

  async function doSearch() {
    searching = true;
    searchError = '';
    searchNotice = '';
    try {
      const { results, notFound } = await searchByIsbn(searchIsbn);
      searchResults = results;
      if (results.length === 0) {
        searchError = 'openBDに該当する本が見つかりませんでした。下のフォームから手入力で登録できます。';
      } else if (notFound.length > 0) {
        searchNotice = `見つからなかったISBN: ${notFound.join(', ')}`;
      }
    } catch (e) {
      searchError = e instanceof Error ? e.message : '検索中にエラーが発生しました。';
      searchResults = [];
    } finally {
      searching = false;
    }
  }

  /** 著者名から空白(半角・全角・タブ)をすべて取り除く */
  function normalizeAuthor(value: string): string {
    return value.replace(/\s+/g, '');
  }

  function selectResult(r: BookSearchResult) {
    title = r.title;
    author = normalizeAuthor(r.author);
    if (r.coverUrl) coverUrl = r.coverUrl;
    selectedResultId = r.id;
    titleError = '';
  }

  function parseTags(text: string): string[] {
    return Array.from(
      new Set(
        text
          .split(/[、,]/)
          .map((t) => t.trim())
          .filter(Boolean),
      ),
    );
  }

  function submit() {
    if (!title.trim()) {
      titleError = 'タイトルを入力してください';
      return;
    }
    const tags = parseTags(tagsText);
    // 読了以外に戻した場合は読了年月を消す
    const finishDate = status === '読了' ? fromMonthInput(finishMonth) : undefined;
    if (existing) {
      books.updateBook(existing.id, {
        title: title.trim(),
        author: normalizeAuthor(author),
        coverUrl: coverUrl.trim() || undefined,
        status,
        tags,
        finishDate,
        review: review.trim() || undefined,
        rating,
        memos,
      });
    } else {
      books.addBook({
        title: title.trim(),
        author: normalizeAuthor(author),
        coverUrl: coverUrl.trim() || undefined,
        status,
        tags,
        finishDate,
        review,
        rating,
        memos,
      });
    }
    currentView.set({ name: 'shelf' });
  }

  function cancel() {
    currentView.set({ name: 'shelf' });
  }

  function removeBook() {
    if (!existing) return;
    if (confirm(`「${existing.title}」を本棚から削除しますか?`)) {
      books.deleteBook(existing.id);
      currentView.set({ name: 'shelf' });
    }
  }
</script>

<section class="form-page">
  <h2>{existing ? '本の情報を編集' : '本を追加'}</h2>

  {#if !existing}
    <div class="card search-panel">
      <h3>ISBNで検索して追加</h3>
      <p class="hint">
        ISBN(10桁/13桁、ハイフンあり可)を入力すると openBD から書誌情報を取得します。カンマ区切りで複数まとめて検索できます。
      </p>
      <form class="search-form" on:submit|preventDefault={doSearch}>
        <input type="text" bind:value={searchIsbn} placeholder="例: 978-4-10-100154-8" />
        <button type="submit" class="btn btn-primary" disabled={searching}>
          {searching ? '検索中...' : '検索'}
        </button>
      </form>

      {#if searchError}
        <p class="error">{searchError}</p>
      {/if}
      {#if searchNotice}
        <p class="notice">{searchNotice}</p>
      {/if}

      {#if searchResults.length > 0}
        <ul class="results">
          {#each searchResults as r (r.id)}
            <li>
              <button
                type="button"
                class="result"
                class:selected={selectedResultId === r.id}
                on:click={() => selectResult(r)}
              >
                <div class="result-cover">
                  <BookCover src={r.coverUrl} title={r.title} />
                </div>
                <div class="result-info">
                  <span class="result-title">{r.title}</span>
                  <span class="result-author">{r.author || '著者不明'}</span>
                  <span class="result-meta">
                    {[r.publisher, r.publishedDate].filter(Boolean).join(' ・ ')}
                  </span>
                </div>
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}

  <form class="card form" on:submit|preventDefault={submit}>
    <label>
      <!-- ラベル文字列を1つのflexアイテムにまとめて「タイトル *」を横並びにする -->
      <span class="label-text">タイトル <span class="required">*</span></span>
      <input type="text" bind:value={title} placeholder="吾輩は猫である" />
      {#if titleError}<p class="error">{titleError}</p>{/if}
    </label>
    <label>
      著者
      <input
        type="text"
        bind:value={author}
        placeholder="夏目漱石"
        on:blur={() => (author = normalizeAuthor(author))}
      />
    </label>
    <div class="cover-row">
      <div class="cover-preview">
        <BookCover src={coverUrl.trim() || undefined} title={title} fit="contain" />
      </div>
      <label class="cover-field">
        表紙画像URL(任意)
        <input type="text" bind:value={coverUrl} placeholder="https://..." />
      </label>
    </div>
    <div class="row">
      <label>
        ステータス
        <select bind:value={status}>
          <option value="未読">未読</option>
          <option value="読書中">読書中</option>
          <option value="読了">読了</option>
          <option value="挫折">挫折</option>
        </select>
      </label>
      {#if status === '読了'}
        <label>
          読了年月
          <input type="month" bind:value={finishMonth} />
        </label>
      {/if}
    </div>
    <div class="rating-field" class:disabled={!canRate}>
      <span class="field-label">評価</span>
      <StarRating {rating} editable={canRate} size={24} on:change={(e) => (rating = e.detail)} />
      {#if !canRate}
        <span class="field-hint">挫折した本は評価できません</span>
      {/if}
    </div>
    <label>
      タグ(カンマ区切り)
      <input type="text" bind:value={tagsText} placeholder="小説, 日本文学" />
    </label>
    <label>
      感想
      <textarea rows="5" bind:value={review} placeholder="この本の感想を書く..."></textarea>
    </label>

    <div class="memo-field">
      <span class="label-text">メモ</span>
      <div class="memo-form">
        <input
          type="text"
          inputmode="numeric"
          placeholder="p."
          bind:value={memoPage}
          class="memo-page"
          on:keydown={onMemoKeydown}
          on:input={onPageInput}
          on:compositionstart={() => (composingPage = true)}
          on:compositionend={onPageCompositionEnd}
          on:blur={applyPageNormalize}
        />
        <input
          type="text"
          placeholder="引用や気づきを記録..."
          bind:value={memoText}
          class="memo-text"
          on:keydown={onMemoKeydown}
        />
        <button type="button" class="btn btn-primary" on:click={addMemo}>追加</button>
      </div>
      {#if memos.length === 0}
        <p class="memo-empty">まだメモがありません。</p>
      {:else}
        <ul class="memo-list">
          {#each memos as memo (memo.id)}
            <li>
              <div class="memo-meta">
                <span>{formatMemoDate(memo.date)}</span>
                {#if memo.page !== undefined}<span>p.{memo.page}</span>{/if}
                <button type="button" class="btn-link" on:click={() => removeMemo(memo.id)}>
                  削除
                </button>
              </div>
              <p class="memo-body">{memo.text}</p>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <div class="actions">
      {#if existing}
        <button type="button" class="btn btn-danger delete" on:click={removeBook}>削除</button>
      {/if}
      <button type="button" class="btn" on:click={cancel}>キャンセル</button>
      <button type="submit" class="btn btn-primary">{existing ? '更新する' : '登録する'}</button>
    </div>
  </form>
</section>

<style>
  .form-page {
    max-width: 640px;
    margin: 1.5rem auto 0;
  }
  .search-panel {
    padding: 1.25rem 1.5rem;
    margin-bottom: 1.25rem;
  }
  .hint {
    margin: 0.1rem 0 0.9rem;
    font-size: 0.85rem;
    color: var(--color-text-muted);
  }
  .search-form {
    display: flex;
    gap: 0.6rem;
    flex-wrap: wrap;
  }
  .search-form input {
    flex: 1 1 180px;
  }
  .results {
    list-style: none;
    margin: 1rem 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 0.6rem;
  }
  .result {
    display: flex;
    gap: 0.7rem;
    text-align: left;
    padding: 0.6rem;
    border: 1px solid var(--color-border);
    border-radius: 8px;
    background: var(--color-surface);
    width: 100%;
  }
  .result:hover {
    background: var(--color-surface-alt);
  }
  .result.selected {
    border-color: var(--color-primary);
    background: var(--color-surface-alt);
  }
  .result-cover {
    width: 44px;
    height: 62px;
    flex-shrink: 0;
    background: var(--color-surface);
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .result-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }
  .result-title {
    font-size: 0.88rem;
    font-weight: 600;
    line-height: 1.3;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .result-author,
  .result-meta {
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.9rem;
    color: var(--color-text-muted);
  }
  .row {
    display: flex;
    gap: 1rem;
  }
  .row label {
    flex: 1;
  }
  textarea {
    resize: vertical;
    line-height: 1.6;
  }
  .cover-row {
    display: flex;
    gap: 0.9rem;
    align-items: flex-start;
  }
  .cover-preview {
    width: 64px;
    height: 90px;
    flex-shrink: 0;
    background: #fff;
    border: 1px solid var(--color-border);
    border-radius: 6px;
    overflow: hidden;
  }
  .cover-field {
    flex: 1;
  }
  .rating-field {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  .field-label {
    font-size: 0.9rem;
    color: var(--color-text-muted);
  }
  .field-hint {
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }
  .memo-field {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.9rem;
    color: var(--color-text-muted);
  }
  .memo-form {
    display: flex;
    gap: 0.5rem;
  }
  .memo-page {
    width: 72px;
  }
  .memo-text {
    flex: 1;
    min-width: 0;
  }
  .memo-empty {
    margin: 0.2rem 0 0;
    font-size: 0.8rem;
  }
  .memo-list {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }
  .memo-list li {
    border-top: 1px solid var(--color-border);
    padding-top: 0.55rem;
  }
  .memo-meta {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }
  .memo-body {
    margin: 0.2rem 0 0;
    color: var(--color-text);
    white-space: pre-wrap;
  }
  .btn-link {
    background: none;
    border: none;
    color: var(--color-danger);
    padding: 0;
    font-size: 0.75rem;
    margin-left: auto;
  }
  .rating-field.disabled :global(.stars) {
    opacity: 0.45;
  }
  .delete {
    margin-right: auto;
  }
  .required {
    color: var(--color-danger);
  }
  .error {
    color: var(--color-danger);
    font-size: 0.8rem;
    margin: 0;
  }
  .notice {
    color: var(--color-text-muted);
    font-size: 0.8rem;
    margin: 0.5rem 0 0;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.6rem;
    margin-top: 0.5rem;
  }
</style>
