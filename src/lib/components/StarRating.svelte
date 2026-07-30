<script lang="ts">
  export let rating: number = 0;
  export let editable = false;
  export let size = 18;

  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher<{ change: number }>();

  function setRating(n: number) {
    if (!editable) return;
    dispatch('change', n === rating ? 0 : n);
  }
</script>

<div class="stars" style="--size:{size}px" class:editable role="group" aria-label="評価">
  {#each [1, 2, 3, 4, 5] as n}
    <button
      type="button"
      class="star"
      class:filled={n <= rating}
      disabled={!editable}
      on:click={() => setRating(n)}
      aria-label={`${n}つ星`}
    >
      ★
    </button>
  {/each}
</div>

<style>
  .stars {
    display: inline-flex;
    gap: 2px;
  }
  .star {
    background: none;
    border: none;
    padding: 0;
    font-size: var(--size);
    line-height: 1;
    color: var(--color-icon-bg);
    cursor: default;
  }
  .stars.editable .star {
    cursor: pointer;
  }
  .star.filled {
    color: var(--color-star);
  }
</style>
