<script lang="ts">
	import { createFlicker, type SteppedClock } from './clock.svelte.js';
	import { breachBlocks, f1, slabPoints, type Placed } from './geometry.js';
	import { describeNode, fit, nameOf } from './text.js';
	import Verdict from './Verdict.svelte';

	interface Props {
		placed: Placed;
		triad: boolean;
		compact: boolean;
		selected: boolean;
		clock: SteppedClock;
		live: boolean;
		onchoose: () => void;
	}

	let { placed: p, triad, compact, selected, clock, live, onchoose }: Props = $props();

	// svelte-ignore state_referenced_locally
	const flicker = createFlicker(
		() => p.status,
		clock,
		() => live
	);
	const node = $derived(p.node);
	const name = $derived(nameOf(node));

	const valueSize = $derived(triad ? 12 : Math.max(8.5, p.fs * 0.74));
	const hasValue = $derived(!!node.value && p.h >= p.fs * 2.3);
	// the label sits off a single cut corner, so it reads centred in the solid part
	const lift = $derived(
		triad && p.cuts.length === 1 ? p.h * (p.cuts[0].startsWith('t') ? 0.1 : -0.1) : 0
	);
	const labelY = $derived(p.y + p.fs * (hasValue ? -0.12 : 0.36) + lift);

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		onchoose();
	}
</script>

<g
	class={p.core ? 'eu-sm-core' : 'eu-sm-slab'}
	data-status={flicker.status}
	data-kind={p.core ? undefined : node.kind}
	data-selected={selected ? '' : undefined}
	role="button"
	tabindex="0"
	aria-pressed={selected}
	aria-label={describeNode(node)}
	onclick={onchoose}
	{onkeydown}
>
	{#if p.core}
		<rect
			class="eu-sm-core-shape"
			x={f1(p.x - p.w / 2)}
			y={f1(p.y - p.h / 2)}
			width={f1(p.w)}
			height={f1(p.h)}
		/>
		<text
			class="eu-sm-core-label"
			x={f1(p.x)}
			y={f1(p.y + p.fs * 0.36)}
			text-anchor="middle"
			style:--fs={p.fs}
		>
			{fit(name, p.w - 14, p.fs, 0.56)}
		</text>
	{:else}
		<polygon class="eu-sm-slab-shape" points={slabPoints(p)} />
		{#if triad && p.status === 'fail'}
			<g class="eu-sm-breach" aria-hidden="true">
				{#each breachBlocks(p) as block, i (i)}
					<rect x={f1(block.x)} y={f1(block.y)} width={f1(block.w)} height={f1(block.h)} />
				{/each}
			</g>
		{/if}
		<text
			class="eu-sm-slab-label"
			x={f1(p.x)}
			y={f1(labelY)}
			text-anchor="middle"
			style:--fs={p.fs}
		>
			{fit(name, p.w - 12, p.fs)}
		</text>
		{#if hasValue}
			{' '}
			<text
				class="eu-sm-slab-value"
				x={f1(p.x)}
				y={f1(labelY + valueSize * 1.35)}
				text-anchor="middle"
				style:--fs={valueSize}
			>
				{fit(node.value ?? '', p.w - 12, valueSize, 0.55)}
			</text>
		{/if}
	{/if}
</g>

{#if !p.core && node.verdict}
	<Verdict {p} verdict={node.verdict} {triad} {compact} onclick={onchoose} />
{/if}
