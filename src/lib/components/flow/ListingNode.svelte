<script lang="ts">
	import type { NodeProps } from '@xyflow/svelte';
	import CellHandles from './CellHandles.svelte';
	import { getFlowState } from './context.js';
	import { LISTING_LINE, LISTING_ROLL } from './graph.js';
	import { makeListing } from './listing.js';
	import type { EvaFlowNode } from './types.js';

	let { data }: NodeProps<Extract<EvaFlowNode, { type?: 'evaListing' }>> = $props();

	const flow = getFlowState();
	const spec = $derived(data.spec);
	const count = $derived(spec.lines ?? 64);
	const lines = $derived(makeListing(spec.seed ?? 11, count + LISTING_ROLL));
	const side = $derived(spec.sideWidth ?? 96);
	const breach = $derived(
		spec.state === 'breach' || !!spec.ports?.some((port) => flow.breached.has(port.id))
	);
</script>

<div
	class="eu-flow-listing"
	data-state={breach ? 'breach' : 'ok'}
	style:--eu-flow-line="{LISTING_LINE}px"
	style:--eu-flow-side="{side}px"
>
	{#if spec.title}<div class="eu-flow-listing-title">{spec.title}</div>{/if}
	<div class="eu-flow-listing-main">
		{#if side > 0}
			<div
				class="eu-flow-listing-side"
				style:width="{side}px"
				style:height="{count * LISTING_LINE}px"
			>
				{#each spec.sections as section, i (i)}
					<div class="eu-flow-section" style:top="{section.at * LISTING_LINE}px">
						<span class="eu-flow-section-label">{section.label}</span>
						{#each section.rows as row, j (j)}<span class="eu-flow-section-row">{row}</span>{/each}
					</div>
				{/each}
			</div>
		{/if}
		<div class="eu-flow-listing-box" style:width="{spec.width ?? 220}px">
			<div
				class="eu-flow-lines"
				style:height="{count * LISTING_LINE}px"
				style:--eu-flow-count={count}
			>
				<div class="eu-flow-lines-roll">
					{#each lines as line, i (i)}
						<div class="eu-flow-line" style:--l={Math.min(i, count)}>{line || ' '}</div>
					{/each}
				</div>
			</div>
			{#each spec.ports as port (port.id)}
				<span
					class="eu-flow-port"
					data-state={flow.breached.has(port.id) ? 'breach' : 'ok'}
					style:top="{port.at * LISTING_LINE}px"
				>
					<CellHandles id={port.id} side="l" />
					<CellHandles id={port.id} side="r" />
				</span>
			{/each}
		</div>
	</div>
</div>
