<script lang="ts">
  import './app.css';
  import { currentView } from './lib/view';
  import NavBar from './lib/components/NavBar.svelte';
  import BookshelfView from './lib/components/BookshelfView.svelte';
  import BookFormView from './lib/components/BookFormView.svelte';
  import StatsView from './lib/components/StatsView.svelte';
  import MemoListView from './lib/components/MemoListView.svelte';
</script>

<NavBar />

<main class="app-shell">
  {#if $currentView.name === 'shelf'}
    <BookshelfView />
  {:else if $currentView.name === 'add'}
    <BookFormView />
  {:else if $currentView.name === 'edit'}
    <BookFormView bookId={$currentView.bookId} />
  {:else if $currentView.name === 'stats'}
    <StatsView />
  {:else if $currentView.name === 'memos'}
    <MemoListView />
  {/if}
</main>
