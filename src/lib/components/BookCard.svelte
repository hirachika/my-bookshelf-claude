<script lang="ts">
  import type { Book } from '../types';
  import StarRating from './StarRating.svelte';
  import { currentView } from '../view';
  import { formatMonth } from '../month';
  import BookCover from './BookCover.svelte';

  export let book: Book;

  function openEdit() {
    currentView.set({ name: 'edit', bookId: book.id });
  }
</script>

<button class="card book-card" on:click={openEdit}>
  <div class="cover">
    <BookCover src={book.coverUrl} title={book.title} fit="contain" />
  </div>
  <div class="info">
    <div class="badges">
      <span class={`badge badge-status-${book.status}`}>{book.status}</span>
      {#each book.tags as tag}
        <span class="badge">{tag}</span>
      {/each}
    </div>
    <h3 class="title">{book.title}</h3>
    <p class="author">{book.author}</p>
    <StarRating rating={book.rating} size={14} />
    {#if book.status === '読了' && book.finishDate}
      <p class="finish-label">{formatMonth(book.finishDate)}に読了</p>
    {/if}
  </div>
</button>

<style>
  .book-card {
    display: flex;
    flex-direction: column;
    text-align: left;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    width: 100%;
  }
  .cover {
    height: 100px;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .info {
    padding: 0.55rem 0.75rem 0.65rem;
    display: flex;
    flex-direction: column;
    gap: 0.18rem;
  }
  .title {
    font-size: 0.92rem;
    margin: 0.05rem 0 0;
    line-height: 1.3;
  }
  .author {
    margin: 0;
    color: var(--color-text-muted);
    font-size: 0.85rem;
  }
  .finish-label {
    margin: 0;
    font-size: 0.75rem;
    color: var(--color-text-muted);
  }
  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
</style>
