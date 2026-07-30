<script lang="ts">
  import { currentView } from '../view';

  function go(name: 'shelf' | 'add' | 'stats' | 'memos') {
    currentView.set({ name });
  }

  $: active = $currentView.name;
</script>

<header class="nav">
  <div class="brand">My BookShelf</div>
  <nav>
    <button class="btn" class:active={active === 'shelf'} on:click={() => go('shelf')}>本棚</button>
    <button class="btn" class:active={active === 'stats'} on:click={() => go('stats')}>統計</button>
    <button class="btn" class:active={active === 'memos'} on:click={() => go('memos')}>メモ</button>
    <button class="btn btn-primary" on:click={() => go('add')}>+ 本を追加</button>
  </nav>
</header>

<style>
  .nav {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.5rem;
    background: var(--color-header-bg);
  }
  .brand {
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--color-header-heading);
  }
  nav {
    display: flex;
    gap: 0.5rem;
  }
  /* ヘッダー内のボタンは白背景・黒文字で統一 */
  nav :global(.btn),
  nav :global(.btn-primary) {
    background: var(--color-header-btn-bg);
    color: var(--color-header-btn-text);
    border-color: var(--color-header-btn-bg);
  }
  nav :global(.btn:hover),
  nav :global(.btn-primary:hover) {
    background: var(--color-surface-alt);
    border-color: var(--color-surface-alt);
  }
  nav :global(.btn.active) {
    background: var(--color-surface-alt);
    border-color: var(--color-surface-alt);
    font-weight: 600;
  }
</style>
