<script lang="ts">
	import CellHandles from './CellHandles.svelte';
	import { getFlowState } from './context.js';
	import type { EvaFlowCell } from './types.js';

	let { cell, index }: { cell: EvaFlowCell; index: number } = $props();

	const flow = getFlowState();
	const state = $derived(cell.state === 'breach' || flow.breached.has(cell.id) ? 'breach' : 'ok');

	function onclick(event: MouseEvent) {
		event.stopPropagation();
		flow.toggle?.(cell.id);
	}
	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		event.stopPropagation();
		flow.toggle?.(cell.id);
	}
</script>

<div class="eu-flow-row" data-state={state} data-index={index}>
	<CellHandles id={cell.id} side="l" />
	<span class="eu-flow-row-gutter" aria-hidden="true"></span>
	{#if flow.toggle}
		<span
			class="eu-flow-cell"
			data-bloom
			role="switch"
			tabindex="0"
			aria-checked={state === 'breach'}
			aria-label="{cell.label ?? cell.id}: {state}"
			{onclick}
			{onkeydown}
		></span>
	{:else}
		<span class="eu-flow-cell" data-bloom></span>
	{/if}
	<span class={cell.label ? 'eu-flow-label' : 'eu-flow-label-anchor'}>
		{cell.label}<CellHandles id={cell.id} side="r" />
	</span>
</div>
