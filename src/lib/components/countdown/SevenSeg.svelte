<script lang="ts">
	import { SEG_POLYS, countdownItems, segmentsOn } from './sevenSeg.js';
	import type { EvaCountdownDigitsProps } from './types.js';

	let { mins, secs, centis, class: className, ...rest }: EvaCountdownDigitsProps = $props();

	const items = $derived(countdownItems(mins, secs, centis));
</script>

<svg
	{...rest}
	viewBox="0 0 338 104"
	class={className}
	data-bloom="true"
	aria-label="{mins}:{secs}.{centis}"
	role="img"
	preserveAspectRatio="xMidYMid meet"
>
	<g transform="translate(8, 2) skewX(-5)">
		{#each items as it, idx (idx)}
			<g transform="translate({it.x}, {it.yOff}) scale({it.scale})">
				{#if it.ch === ':'}
					<circle cx="9" cy="31" r="5.2" class="eu-7seg-on" />
					<circle cx="9" cy="69" r="5.2" class="eu-7seg-on" />
				{:else if it.ch === '.'}
					<circle cx="8" cy="91" r="5.4" class="eu-7seg-on" />
				{:else}
					{#each SEG_POLYS as pts, i (i)}
						<polygon points={pts} class={segmentsOn(it.ch)[i] ? 'eu-7seg-on' : 'eu-7seg-off'} />
					{/each}
				{/if}
			</g>
		{/each}
	</g>
</svg>
