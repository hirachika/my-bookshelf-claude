<script lang="ts">
  import { books } from '../store';
  import BarChart from './BarChart.svelte';
  import MonthlyChart from './MonthlyChart.svelte';

  $: total = $books.length;
  $: finished = $books.filter((b) => b.status === '読了');
  $: abandoned = $books.filter((b) => b.status === '挫折');

  const MONTHS_SHOWN = 12;

  $: monthlyData = (() => {
    const counts = new Map<string, number>();
    for (const b of finished) {
      if (!b.finishDate) continue;
      const d = new Date(b.finishDate);
      counts.set(
        `${d.getFullYear()}-${d.getMonth() + 1}`,
        (counts.get(`${d.getFullYear()}-${d.getMonth() + 1}`) ?? 0) + 1,
      );
    }
    const now = new Date();
    return Array.from({ length: MONTHS_SHOWN }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (MONTHS_SHOWN - 1 - i), 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      return { key, year: d.getFullYear(), month: d.getMonth() + 1, value: counts.get(key) ?? 0 };
    });
  })();

  $: monthlyTotal = monthlyData.reduce((sum, d) => sum + d.value, 0);
  $: monthlyAvg = monthlyTotal / MONTHS_SHOWN;
  /** 直近12ヶ月の集計外にある読了本(読了日なしを含む) */
  $: outsideWindow = finished.length - monthlyTotal;

  $: yearData = (() => {
    const counts = new Map<string, number>();
    for (const b of finished) {
      if (!b.finishDate) continue;
      const year = String(new Date(b.finishDate).getFullYear());
      counts.set(year, (counts.get(year) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, value]) => ({ label: `${label}年`, value }));
  })();

  /** 読んでいない本は統計に含めない方針なので、タグ別も読了のみで集計する */
  $: tagData = (() => {
    const counts = new Map<string, number>();
    for (const b of finished) {
      for (const t of b.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([label, value]) => ({ label, value }));
  })();

  /** 読了した本のうち評価済みのものだけで平均を出す(挫折・未読・読書中は含めない) */
  $: avgRating = (() => {
    const rated = finished.filter((b) => b.rating > 0);
    if (rated.length === 0) return 0;
    return rated.reduce((sum, b) => sum + b.rating, 0) / rated.length;
  })();

  /**
   * 記録全体での月平均読了冊数。
   * 最初に読了した月から今月までを対象期間とする(グラフ横の月平均は直近12ヶ月のみ)。
   */
  $: avgPerMonth = (() => {
    const dated = finished.filter((b) => b.finishDate);
    if (dated.length === 0) return 0;
    const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();
    const now = new Date();
    const first = Math.min(...dated.map((b) => monthIndex(new Date(b.finishDate!))));
    const months = Math.max(1, monthIndex(now) - first + 1);
    return dated.length / months;
  })();
</script>

<section class="stats">
  <h2>統計</h2>

  <div class="tiles">
    <div class="card tile">
      <span class="tile-value">{total}</span>
      <span class="tile-label">登録冊数</span>
    </div>
    <div class="card tile">
      <span class="tile-value">{finished.length}</span>
      <span class="tile-label">読了</span>
    </div>
    <div class="card tile">
      <span class="tile-value">{avgPerMonth.toFixed(1)}</span>
      <span class="tile-label">月平均冊数(読了)</span>
    </div>
    <div class="card tile">
      <span class="tile-value">{abandoned.length}</span>
      <span class="tile-label">挫折</span>
    </div>
    <div class="card tile">
      <span class="tile-value">{avgRating.toFixed(1)}</span>
      <span class="tile-label">平均評価(読了)</span>
    </div>
  </div>

  <div class="charts">
    <div class="card chart-card wide">
      <div class="chart-head">
        <h3>月別読了冊数(直近12ヶ月)</h3>
        <span class="chart-sub">
          合計 {monthlyTotal}冊 ・ 月平均 {monthlyAvg.toFixed(1)}冊
          {#if outsideWindow > 0}・ 期間外/読了日なし {outsideWindow}冊{/if}
        </span>
      </div>
      <MonthlyChart data={monthlyData} />
    </div>
    <div class="card chart-card">
      <h3>年別読了冊数</h3>
      <BarChart data={yearData} unit="冊" />
    </div>
    <div class="card chart-card">
      <h3>タグ別冊数(読了・上位8件)</h3>
      <BarChart data={tagData} unit="冊" color="var(--color-text-muted)" />
    </div>
  </div>
</section>

<style>
  .stats {
    margin-top: 1.25rem;
  }
  .tiles {
    display: grid;
    /* 5枚が1行に収まる幅。狭い画面では自動的に折り返す */
    grid-template-columns: repeat(auto-fit, minmax(118px, 1fr));
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  .tile {
    padding: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  .tile-value {
    font-size: 1.7rem;
    font-weight: 700;
  }
  .tile-label {
    font-size: 0.8rem;
    color: var(--color-text-muted);
  }
  .charts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
  }
  .chart-card {
    padding: 1.25rem 1.5rem;
  }
  .chart-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.6rem;
    margin-bottom: 0.9rem;
  }
  .chart-head h3 {
    margin: 0;
  }
  .chart-sub {
    font-size: 0.78rem;
    color: var(--color-text-muted);
  }
  .wide {
    grid-column: 1 / -1;
  }
</style>
