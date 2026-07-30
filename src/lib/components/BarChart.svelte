<script lang="ts">
  export let data: { label: string; value: number }[] = [];
  export let color = 'var(--color-primary)';
  export let unit = '';

  $: max = Math.max(1, ...data.map((d) => d.value));
</script>

<div class="bar-chart">
  {#if data.length === 0}
    <p class="muted">データがありません。</p>
  {:else}
    {#each data as d}
      <div class="row">
        <span class="label">{d.label}</span>
        <div class="track">
          <div class="fill" style={`width:${(d.value / max) * 100}%; background:${color};`}></div>
        </div>
        <span class="value">{d.value}{unit}</span>
      </div>
    {/each}
  {/if}
</div>

<style>
  .bar-chart {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .row {
    display: grid;
    grid-template-columns: 5.5rem 1fr 3rem;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.85rem;
  }
  .label {
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .track {
    height: 12px;
    border-radius: 999px;
    background: var(--color-track);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    border-radius: 999px;
  }
  .value {
    text-align: right;
    color: var(--color-text-muted);
  }
  .muted {
    color: var(--color-text-muted);
  }
</style>
