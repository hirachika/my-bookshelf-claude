<script lang="ts">
  export let data: { key: string; year: number; month: number; value: number }[] = [];
  export let unit = '冊';

  /**
   * 冊数は整数なので、目盛り幅を 1 / 2 / 5 / 10 系列の整数に限定して
   * 4区切り程度になるスケールを選ぶ
   */
  function chooseScale(max: number): { axisMax: number; ticks: number[] } {
    if (max <= 0) return { axisMax: 1, ticks: [0, 1] };
    const rough = max / 4;
    const pow = Math.pow(10, Math.floor(Math.log10(rough)));
    const f = rough / pow;
    const step = Math.max(1, Math.round((f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow));
    const axisMax = Math.ceil(max / step) * step;
    const ticks: number[] = [];
    for (let v = 0; v <= axisMax; v += step) ticks.push(v);
    return { axisMax, ticks };
  }

  $: max = Math.max(0, ...data.map((d) => d.value));
  $: scale = chooseScale(max);
  $: axisMax = scale.axisMax;
  $: ticks = scale.ticks;
  $: total = data.reduce((sum, d) => sum + d.value, 0);
  // 直接ラベルは最大値の月だけに絞る(全点に数値を置かない)
  $: peakKey = max > 0 ? data.find((d) => d.value === max)?.key : undefined;
</script>

<div class="chart">
  {#if total === 0}
    <p class="muted">この期間に読了した本はまだありません。</p>
  {:else}
    <div class="plot" aria-hidden="true">
      <div class="y-axis">
        {#each ticks as t}
          <span class="tick" style={`bottom:${(t / axisMax) * 100}%`}>{t}</span>
        {/each}
      </div>
      <div class="grid-area">
        {#each [...ticks].reverse() as t}
          <div class="gridline" style={`bottom:${(t / axisMax) * 100}%`}></div>
        {/each}
        <div class="bands">
          {#each data as d (d.key)}
            <div class="band">
              <div class="col-wrap">
                {#if d.value > 0}
                  <div class="col" style={`height:${(d.value / axisMax) * 100}%`}>
                    {#if d.key === peakKey}
                      <span class="cap-label">{d.value}</span>
                    {/if}
                  </div>
                {/if}
              </div>
              <div class="tip">{d.year}年{d.month}月: {d.value}{unit}</div>
            </div>
          {/each}
        </div>
      </div>
    </div>
    <div class="x-axis" aria-hidden="true">
      {#each data as d, i (d.key)}
        <div class="x-label">
          <span class="x-month">{d.month}</span>
          <span class="x-year">{d.month === 1 || i === 0 ? d.year : ''}</span>
        </div>
      {/each}
    </div>
  {/if}

  <details class="table-view">
    <summary>データを表で見る</summary>
    <table>
      <thead>
        <tr><th scope="col">月</th><th scope="col">読了冊数</th></tr>
      </thead>
      <tbody>
        {#each data as d (d.key)}
          <tr>
            <th scope="row">{d.year}年{d.month}月</th>
            <td>{d.value}{unit}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </details>
</div>

<style>
  .chart {
    display: flex;
    flex-direction: column;
  }
  .plot {
    display: flex;
    gap: 0.5rem;
    height: 170px;
    /* 最大値の直接ラベルがはみ出す分の余白 */
    margin-top: 1.1rem;
  }
  .y-axis {
    position: relative;
    width: 1.6rem;
    flex-shrink: 0;
    font-size: 0.7rem;
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
  }
  /* 目盛り文字の中心をグリッド線に合わせる */
  .tick {
    position: absolute;
    right: 0;
    transform: translateY(50%);
    line-height: 1;
  }
  .grid-area {
    position: relative;
    flex: 1;
    min-width: 0;
  }
  .gridline {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--color-border);
  }
  .bands {
    position: absolute;
    inset: 0;
    display: flex;
  }
  .band {
    position: relative;
    flex: 1;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    /* 隣り合う棒を分ける2pxの余白 */
    padding: 0 1px;
  }
  .col-wrap {
    position: relative;
    width: 100%;
    max-width: 24px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }
  .col {
    position: relative;
    width: 100%;
    background: var(--color-primary);
    border-radius: 4px 4px 0 0;
    min-height: 3px;
  }
  .cap-label {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-bottom: 2px;
    font-size: 0.7rem;
    color: var(--color-text);
    font-weight: 600;
    pointer-events: none;
  }
  .band:hover .tip {
    opacity: 1;
  }
  .tip {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-bottom: 0.3rem;
    white-space: nowrap;
    background: var(--color-text);
    color: var(--color-bg);
    font-size: 0.72rem;
    padding: 0.2rem 0.45rem;
    border-radius: 6px;
    opacity: 0;
    transition: opacity 0.12s ease;
    pointer-events: none;
    z-index: 2;
  }
  .x-axis {
    display: flex;
    margin-left: calc(1.6rem + 0.5rem);
    margin-top: 0.35rem;
  }
  .x-label {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 0.7rem;
    color: var(--color-text-muted);
    font-variant-numeric: tabular-nums;
  }
  .x-year {
    font-size: 0.62rem;
    min-height: 0.9em;
  }
  .table-view {
    margin-top: 0.9rem;
    font-size: 0.8rem;
    color: var(--color-text-muted);
  }
  .table-view summary {
    cursor: pointer;
  }
  .table-view table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 0.5rem;
    color: var(--color-text);
  }
  .table-view th,
  .table-view td {
    text-align: left;
    padding: 0.25rem 0.4rem;
    border-bottom: 1px solid var(--color-border);
    font-weight: 400;
  }
  .table-view td {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .muted {
    color: var(--color-text-muted);
    margin: 0.5rem 0;
  }
</style>
