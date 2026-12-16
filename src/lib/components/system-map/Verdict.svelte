<script lang="ts">
	import { f1, type Placed } from './geometry.js';
	import { VERDICT_JP } from './text.js';
	import type { SystemMapVerdict } from './types.js';

	interface Props {
		p: Placed;
		verdict: SystemMapVerdict;
		triad: boolean;
		compact: boolean;
		onclick: () => void;
	}

	let { p, verdict, triad, compact, onclick }: Props = $props();

	const GAP = 8;
	const w = $derived(compact ? 26 : 30);
	const h = $derived(compact ? 50 : 66);
	const fs = $derived(compact ? 16 : 20);
	const x = $derived(p.verdictSide === 'right' ? p.x + p.w / 2 + GAP : p.x - p.w / 2 - GAP - w);
	const y = $derived(p.y - p.h / 2);
</script>

<!--
	Drawn beside the slab's button, not in it, so the button's name matches its own text. A click
	still counts as the slab's; the keyboard and screen readers use the slab.
-->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<g lang="ja" aria-hidden="true" style:cursor="pointer" {onclick}>
	{#if triad}
		<g class="eu-sm-verdict" data-verdict={verdict}>
			<rect x={f1(x)} y={f1(y)} width={w} height={h} />
			{#each VERDICT_JP[verdict] as character, i (i)}
				<text
					x={f1(x + w / 2)}
					y={f1(y + h * 0.42 + i * fs * 1.08)}
					text-anchor="middle"
					style:--fs={fs}
				>
					{character}
				</text>
			{/each}
		</g>
	{:else}
		<text
			class="eu-sm-verdict-mark"
			data-verdict={verdict}
			x={f1(p.x + p.w / 2 - 3)}
			y={f1(y - 3)}
			text-anchor="end"
			style:--fs={10}
		>
			{VERDICT_JP[verdict]}
		</text>
	{/if}
</g>
