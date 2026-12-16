<script lang="ts">
	import type { AreaTone } from './types.js';

	interface Props {
		x: string;
		hx: number;
		width: number;
		rows: { label: string; value: string; tone: AreaTone }[];
	}
	let { x, hx, width, rows }: Props = $props();
	const left = $derived(hx > width * 0.62);
</script>

<div class="eu-ac-tip" style={left ? `right:${width - hx + 12}px` : `left:${hx + 12}px`}>
	<div class="eu-ac-tip-x">{x}</div>
	{#each rows as r (r.label)}
		<div class="eu-ac-tip-row" data-tone={r.tone}>
			<i></i>
			<span>{r.label}</span>
			<b>{r.value}</b>
		</div>
	{/each}
</div>
