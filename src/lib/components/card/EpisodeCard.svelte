<script lang="ts">
	import type { EvaEpisodeCardProps } from './types.js';

	let { kicker, jp, sub, class: className, ...rest }: EvaEpisodeCardProps = $props();
</script>

<article {...rest} class={['eu-episode-card', className]}>
	<div class="eu-ep-kicker">{kicker}</div>
	<div class="eu-ep-jp" lang="ja">
		{#each jp as line, i (i)}<span>{line}</span>{/each}
	</div>
	<div class="eu-ep-sub">{sub}</div>
</article>
