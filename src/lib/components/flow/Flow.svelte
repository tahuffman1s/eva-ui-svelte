<script lang="ts">
	import '@xyflow/svelte/dist/base.css';
	import '../../styles/evangelion-flow.css';
	import { SvelteFlow } from '@xyflow/svelte';
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { setFlowState } from './context.js';
	import FlowControls from './FlowControls.svelte';
	import FlowInstance from './FlowInstance.svelte';
	import { phoneFitOptions, toSvelteFlow } from './graph.js';
	import { evaFlowEdgeTypes, evaFlowNodeTypes } from './node-types.js';
	import type { EvaFlowProps } from './types.js';

	let {
		graph,
		breached = $bindable(),
		defaultBreached = [],
		onBreachedChange,
		interactive = true,
		edgeBreach = 'both',
		controls = interactive,
		height = 560,
		phoneFit = true,
		fitView = true,
		fitViewOptions = { padding: '3%' },
		oninit,
		class: className,
		style,
		children,
		...rest
	}: EvaFlowProps = $props();

	// Svelte Flow measures the DOM to place handles, so the server renders an empty frame.
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	const narrow = new MediaQuery('max-width: 600px', false);
	const fit = $derived(
		narrow.current && phoneFit ? phoneFitOptions(graph, fitViewOptions) : fitViewOptions
	);

	// Svelte Flow writes drags and selection back here; a new graph starts over.
	const flow = $derived(toSvelteFlow(graph));
	let nodes = $derived(flow.nodes);
	let edges = $derived(flow.edges);

	// svelte-ignore state_referenced_locally
	let ownBreached = $state.raw(defaultBreached);
	const list = $derived(breached ?? ownBreached);
	const set = $derived(new Set(list));
	const hot = $derived(
		list.length > 0 ||
			graph.nodes.some((n) => n.type === 'stack' && n.cells.some((c) => c.state === 'breach'))
	);

	function toggle(id: string) {
		const next = set.has(id) ? list.filter((other) => other !== id) : [...list, id];
		if (breached === undefined) ownBreached = next;
		else breached = next;
		onBreachedChange?.(next);
	}

	setFlowState({
		get breached() {
			return set;
		},
		get edgeBreach() {
			return edgeBreach;
		},
		get toggle() {
			return interactive && onBreachedChange ? toggle : undefined;
		}
	});
</script>

<div
	class={['eu-flow', className]}
	{style}
	style:height={typeof height === 'number' ? `${height}px` : height}
	data-intrusion={hot ? '' : undefined}
	aria-hidden={mounted ? undefined : 'true'}
>
	{#if mounted}
		{#key narrow.current}
			<SvelteFlow
				bind:nodes
				bind:edges
				nodeTypes={evaFlowNodeTypes}
				edgeTypes={evaFlowEdgeTypes}
				class="react-flow"
				{fitView}
				fitViewOptions={fit}
				minZoom={0.2}
				maxZoom={4}
				nodesConnectable={false}
				edgesFocusable={false}
				nodesDraggable={interactive}
				elementsSelectable={interactive}
				panOnDrag={interactive}
				zoomOnScroll={interactive}
				zoomOnPinch={interactive}
				zoomOnDoubleClick={interactive}
				preventScrolling={false}
				{...rest}
			>
				{#if controls}<FlowControls fitViewOptions={fit} />{/if}
				{#if oninit}<FlowInstance {oninit} />{/if}
				{@render children?.()}
			</SvelteFlow>
		{/key}
	{/if}
</div>

<style>
	/* The two React Flow parts the upstream stylesheet targets that take no class in Svelte Flow. */
	.eu-flow :global(.svelte-flow__viewport) {
		filter: blur(0.35px);
	}
	:global(.eu-shell[data-fui]) .eu-flow :global(.svelte-flow__viewport) {
		filter: none;
	}
	.eu-flow :global(.svelte-flow__attribution) {
		z-index: 7;
		padding: 2px 6px;
		background: transparent;
		font:
			400 9px/1 var(--eva-mono),
			monospace;
		opacity: 0.45;
	}
	.eu-flow :global(.svelte-flow__attribution a) {
		color: var(--eu-flow-mint-ink);
	}
	:global(.eu-shell[data-fui]) .eu-flow :global(.svelte-flow__attribution a) {
		color: var(--fx-grey-mid);
	}
</style>
