<script lang="ts">
	import type { NodeProps } from '@xyflow/svelte';
	import { getFlowState } from './context.js';
	import { GEOMETRY } from './graph.js';
	import StackRow from './StackRow.svelte';
	import type { EvaFlowNode } from './types.js';

	let { data }: NodeProps<Extract<EvaFlowNode, { type?: 'evaStack' }>> = $props();

	const flow = getFlowState();
	const spec = $derived(data.spec);
	const size = $derived(spec.size ?? 'md');
	const metrics = $derived(GEOMETRY[size]);
	const hot = $derived(
		spec.cells.filter((c) => c.state === 'breach' || flow.breached.has(c.id)).length
	);
</script>

{#snippet name()}
	{#if spec.name}<div class="eu-flow-name">{spec.name}</div>{/if}
{/snippet}

<div
	class="eu-flow-stack"
	data-size={size}
	data-hot={hot === 0 ? 'none' : hot === spec.cells.length ? 'all' : 'some'}
	style:--eu-flow-pitch="{metrics.pitch}px"
	style:--eu-flow-gap="{metrics.gap}px"
	style:--eu-flow-gutter="{spec.gutterWidth ?? metrics.gutter}px"
	style:--eu-flow-cellw="{spec.cellWidth ?? metrics.cell}px"
>
	{#if spec.namePosition === 'top'}{@render name()}{/if}
	<div class="eu-flow-body">
		<div class="eu-flow-gutter" aria-hidden="true">
			{#each spec.tags as tag, i (i)}
				<span class="eu-flow-tag" style:top="{tag.at * metrics.pitch}px">{tag.label}</span>
			{/each}
		</div>
		<div class="eu-flow-column" aria-hidden="true"></div>
		<div class="eu-flow-rows">
			{#each spec.cells as cell, index (cell.id)}
				<StackRow {cell} {index} />
			{/each}
		</div>
	</div>
	{#if spec.namePosition !== 'top'}{@render name()}{/if}
	{#if spec.banner}
		<div class="eu-flow-banner">
			<div class="eu-flow-banner-word">
				{#each spec.banner.text as character, i (i)}<span>{character}</span>{/each}
			</div>
			{#if spec.banner.sub?.length}
				<div class="eu-flow-banner-sub">
					{#each spec.banner.sub as line, i (i)}<span>{line}</span>{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>
