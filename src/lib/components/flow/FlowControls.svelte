<script lang="ts">
	import {
		ControlButton,
		Controls,
		useSvelteFlow,
		useSvelteFlowStore,
		type FitViewOptions
	} from '@xyflow/svelte';

	let { fitViewOptions }: { fitViewOptions: FitViewOptions } = $props();

	// Svelte Flow's own buttons take no class, and the stylesheet selects React Flow's.
	const flow = useSvelteFlow();
	const store = useSvelteFlowStore();
	const label = $derived(store.ariaLabelConfig);

	const PLUS = 'M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z';
	const MINUS = 'M0 0h32v4.2H0z';
	const FIT =
		'M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0027.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94c-.531 0-.939-.4-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z';
</script>

{#snippet button(text: string, viewBox: string, d: string, onclick: () => void, disabled = false)}
	<ControlButton
		class="react-flow__controls-button"
		title={text}
		aria-label={text}
		{onclick}
		{disabled}
	>
		<svg {viewBox} aria-hidden="true"><path {d} /></svg>
	</ControlButton>
{/snippet}

<Controls
	class="eu-flow-controls react-flow__controls"
	position="top-right"
	showZoom={false}
	showFitView={false}
	showLock={false}
>
	{@render button(
		label['controls.zoomIn.ariaLabel'],
		'0 0 32 32',
		PLUS,
		() => flow.zoomIn(),
		store.viewport.zoom >= store.maxZoom
	)}
	{@render button(
		label['controls.zoomOut.ariaLabel'],
		'0 0 32 5',
		MINUS,
		() => flow.zoomOut(),
		store.viewport.zoom <= store.minZoom
	)}
	{@render button(label['controls.fitView.ariaLabel'], '0 0 32 30', FIT, () =>
		flow.fitView(fitViewOptions)
	)}
</Controls>
