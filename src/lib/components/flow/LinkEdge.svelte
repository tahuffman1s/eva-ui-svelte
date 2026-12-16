<script lang="ts">
	import type { EdgeProps } from '@xyflow/svelte';
	import { getFlowState } from './context.js';
	import { evaFlowLinkTravel, linePath, linkBreached } from './graph.js';
	import type { EvaFlowEdge } from './types.js';

	let {
		sourceX,
		sourceY,
		targetX,
		targetY,
		data,
		selected,
		interactionWidth = 12
	}: EdgeProps<EvaFlowEdge> = $props();

	/** Half the space between the lines of a double link. */
	const SPREAD = 3.2;

	const flow = getFlowState();
	const line = $derived({ sourceX, sourceY, targetX, targetY });
	const cells = $derived(data?.cells ?? (['', ''] as [string, string]));
	const weight = $derived(data?.weight ?? 1);
	const state = $derived(linkBreached(cells, flow.breached, flow.edgeBreach) ? 'breach' : 'ok');

	// A packet runs once down the link from the end that just fell, and lands as the far cell falls.
	const packet = $derived.by(() => {
		const [from, to] = cells.map((id) => flow.breached.has(id));
		return from === to ? null : from ? 'fwd' : 'rev';
	});
</script>

{#each data?.double ? [SPREAD, -SPREAD] : [0] as offset (offset)}
	<path
		d={linePath(line, offset)}
		class="svelte-flow__edge-path react-flow__edge-path eu-flow-edge"
		fill="none"
		data-state={state}
		data-weight={weight}
		data-selected={selected ? '' : undefined}
	/>
{/each}
<path
	d={linePath(line)}
	class="svelte-flow__edge-interaction"
	fill="none"
	stroke-opacity="0"
	stroke-width={interactionWidth}
/>
{#key packet}
	{#if packet}
		<path
			d={linePath(line)}
			pathLength="1"
			class="eu-flow-packet"
			fill="none"
			data-dir={packet}
			data-weight={weight}
			style:--eu-flow-travel="{evaFlowLinkTravel(...cells)}ms"
		/>
	{/if}
{/key}
