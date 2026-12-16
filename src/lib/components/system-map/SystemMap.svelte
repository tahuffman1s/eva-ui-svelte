<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import '../../styles/evangelion-system-map.css';
	import { playSfx } from '../../core/sfx.js';
	import { buildBars } from './bars.js';
	import { createSteppedClock } from './clock.svelte.js';
	import { f1, framePoints } from './geometry.js';
	import { layoutMap } from './layout.js';
	import MapBars from './MapBars.svelte';
	import MapNode from './MapNode.svelte';
	import MapPlate from './MapPlate.svelte';
	import type { EvaSystemMapProps, SystemMapNode } from './types.js';

	let {
		nodes,
		links = [],
		groups,
		center,
		plate,
		layout = 'auto',
		selected = $bindable(),
		defaultSelected = null,
		onSelect,
		compact = false,
		animate = true,
		minScale = 0.62,
		class: className,
		'aria-label': ariaLabel,
		...rest
	}: EvaSystemMapProps = $props();

	// svelte-ignore state_referenced_locally
	let ownSelection = $state(defaultSelected);
	const selectedId = $derived(selected === undefined ? ownSelection : selected);

	const map = $derived(layoutMap({ nodes, groups, center, layout }, compact));
	const bars = $derived(buildBars(links, map));
	const viewBox = $derived([map.vb.x, map.vb.y, map.vb.w, map.vb.h].map(f1).join(' '));

	const moving = $derived(animate && !prefersReducedMotion.current);
	const clock = createSteppedClock(() => moving);
	// the clock only starts in the browser, so server and first client render match
	const live = $derived(moving && clock.now > 0);

	function choose(node: SystemMapNode) {
		const next = selectedId === node.id ? null : node.id;
		playSfx('click');
		if (selected === undefined) ownSelection = next;
		else selected = next;
		onSelect?.(next ? node : null);
	}
</script>

<div
	{...rest}
	class={['eu-sysmap', className]}
	data-layout={map.kind}
	data-compact={compact ? '' : undefined}
	{@attach clock.attach}
>
	<svg
		class="eu-sysmap-svg"
		{viewBox}
		role="group"
		aria-label={ariaLabel ??
			(plate?.title ? `System map ${plate.title}` : `System map, ${nodes.length} nodes`)}
		style:min-width="{Math.round(map.vb.w * minScale)}px"
	>
		{#each map.frames as frame (frame.id)}
			<g class="eu-sm-group">
				<polygon class="eu-sm-group-frame" points={framePoints(frame)} />
				<text
					class="eu-sm-group-label"
					x={f1(frame.right ? frame.x + frame.w - 2 : frame.x + 2)}
					y={f1(frame.y - 5)}
					text-anchor={frame.right ? 'end' : 'start'}
				>
					{frame.label}
				</text>
			</g>
		{/each}

		<MapBars {bars} kind={map.kind} {clock} {live} />

		{#each map.placed as placed (placed.node.id)}
			<MapNode
				{placed}
				triad={map.kind === 'triad'}
				{compact}
				selected={selectedId === placed.node.id}
				{clock}
				{live}
				onchoose={() => choose(placed.node)}
			/>
		{/each}

		<MapPlate {map} {plate} {compact} selected={nodes.find((n) => n.id === selectedId)} />
	</svg>
</div>
