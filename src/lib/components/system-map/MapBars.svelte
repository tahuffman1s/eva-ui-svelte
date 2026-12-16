<script lang="ts">
	import { packetAt, severedStubs, type Bar } from './bars.js';
	import type { SteppedClock } from './clock.svelte.js';
	import { barPoints, f1, lerp, type Layout } from './geometry.js';

	let {
		bars,
		kind,
		clock,
		live
	}: { bars: Bar[]; kind: Layout['kind']; clock: SteppedClock; live: boolean } = $props();

	const LABEL_SIZE = 9;
</script>

{#each bars as bar (bar.key)}
	{#if bar.state === 'offline'}
		<line
			class="eu-sm-trace"
			x1={f1(bar.vis.a.x)}
			y1={f1(bar.vis.a.y)}
			x2={f1(bar.vis.b.x)}
			y2={f1(bar.vis.b.y)}
		/>
	{:else if bar.state === 'severed'}
		<g class="eu-sm-bar" data-state="severed">
			{#each severedStubs(bar, kind) as points, i (i)}<polygon {points} />{/each}
		</g>
	{:else}
		<polygon
			class="eu-sm-bar"
			data-state={bar.state}
			points={barPoints(bar.full.a, bar.full.b, bar.hw)}
		/>
	{/if}
{/each}

{#if live}
	{#each bars as bar (bar.key)}
		{@const packet = packetAt(bar, clock.now)}
		{@const size = bar.hw * 1.1}
		{#if packet}
			<rect
				class="eu-sm-packet"
				data-state={bar.state}
				x={f1(packet.x - size / 2)}
				y={f1(packet.y - size / 2)}
				width={f1(size)}
				height={f1(size)}
			/>
		{/if}
	{/each}
{/if}

{#each bars as bar (bar.key)}
	{#if bar.link.label}
		{@const middle = lerp(bar.vis, 0.5)}
		{@const width = bar.link.label.length * LABEL_SIZE * 0.62 + 8}
		<g class="eu-sm-link-label" data-state={bar.state}>
			<rect x={f1(middle.x - width / 2)} y={f1(middle.y - 7)} width={f1(width)} height={14} />
			<text x={f1(middle.x)} y={f1(middle.y + 3.2)} text-anchor="middle" style:--fs={LABEL_SIZE}>
				{bar.link.label}
			</text>
		</g>
	{/if}
{/each}
