<script lang="ts">
  import noCover from '../../assets/no-cover.png';

  export let src: string | undefined = undefined;
  export let title = '';
  /** 表紙が縦長に収まらない場合の見せ方 */
  export let fit: 'cover' | 'contain' = 'cover';

  // 画像URLが指定されていても読み込みに失敗したら代替画像に切り替える
  let failed = false;
  $: if (src) failed = false;

  $: showFallback = !src || failed;
</script>

{#if showFallback}
  <img class="cover-img fallback" src={noCover} alt="表紙画像なし" />
{:else}
  <img
    class="cover-img"
    style={`object-fit:${fit}`}
    {src}
    alt={`${title}の表紙`}
    on:error={() => (failed = true)}
  />
{/if}

<style>
  .cover-img {
    width: 100%;
    height: 100%;
    display: block;
  }
  .fallback {
    object-fit: contain;
    padding: 4%;
  }
</style>
