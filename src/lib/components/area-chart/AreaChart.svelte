<script lang="ts">
	import ChartFrame from './ChartFrame.svelte';
	import ChartTip from './ChartTip.svelte';
	import { areaGeometry } from './areaGeometry.js';
	import { defaultFormatX, defaultFormatY, nearestIndex, sliceRange, toneOf } from './chart.js';
	import type { AreaTone, EvaAreaChartProps } from './types.js';

	let {
		data,
		xKey,
		series,
		curve = 'natural',
		stacked = false,
		expanded = false,
		axes = false,
		legend = false,
		height = 220,
		title,
		titleJp,
		description,
		footer,
		footerNote,
		ranges,
		formatX = defaultFormatX,
		formatY = defaultFormatY,
		class: className,
		...rest
	}: EvaAreaChartProps = $props();

	const CYCLE: AreaTone[] = ['amber', 'blue', 'red', 'mint'];
	// svelte-ignore state_referenced_locally
	let range = $state(ranges ? ranges[0].points : 0);
	let hover = $state<number | null>(null);

	const rows = $derived(sliceRange(data, range));
	const tones = $derived(series.map((s, k) => toneOf(s, k, CYCLE)));

	function onMove(e: PointerEvent, xs: number[]) {
		const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		hover = nearestIndex(xs, e.clientX - r.left);
	}
</script>

<ChartFrame
	{...rest}
	class={className}
	{title}
	{titleJp}
	{description}
	{ranges}
	bind:range
	{footer}
	{footerNote}
	legend={legend ? series.map((s, k) => ({ label: s.label, tone: tones[k] })) : undefined}
>
	{#snippet plot(width)}
		{@const g = areaGeometry({ rows, series, width, height, axes, stacked, expanded, curve })}
		{@const hx = hover != null ? g.xs[hover] : 0}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<svg
			{width}
			{height}
			viewBox="0 0 {width} {height}"
			data-bloom="true"
			role="img"
			aria-label={title ?? 'Area chart'}
			onpointermove={(e) => onMove(e, g.xs)}
			onpointerleave={() => (hover = null)}
		>
			{#each g.ticks as t, i (i)}
				<line class="eu-ac-grid" x1={g.padL} x2={width - 8} y1={g.y(t)} y2={g.y(t)} />
			{/each}
			{#if axes}
				{#each g.ticks as t, i (i)}
					<text
						class="eu-ac-tick"
						x={g.padL - 8}
						y={g.y(t)}
						text-anchor="end"
						dominant-baseline="central"
					>
						{expanded ? `${Math.round(t * 100)}%` : formatY(t)}
					</text>
				{/each}
			{/if}
			{#each rows as r, i (i)}
				{#if i % g.every === 0}
					<text
						class="eu-ac-tick"
						x={g.xs[i]}
						y={height - 8}
						text-anchor={i === 0 ? 'start' : 'middle'}
					>
						{formatX(r[xKey])}
					</text>
				{/if}
			{/each}
			{#each g.bands as b, k (series[k].key)}
				<g class="eu-ac-series" data-tone={tones[k]}>
					<path class="eu-ac-area" d={b.area} />
					<path class="eu-ac-line" d={b.line} />
				</g>
			{/each}
			{#if hover != null}
				<g class="eu-ac-cursor">
					<line x1={hx} x2={hx} y1={g.padT} y2={g.padT + g.ih} />
					{#each g.bands as b, k (series[k].key)}
						<circle cx={hx} cy={b.top[hover][1]} r="3.5" data-tone={tones[k]} />
					{/each}
				</g>
			{/if}
		</svg>
		{#if hover != null && rows[hover]}
			<ChartTip
				x={formatX(rows[hover][xKey])}
				{hx}
				{width}
				rows={series.map((s, k) => ({
					label: s.label,
					tone: tones[k],
					value: expanded
						? `${Math.round((g.vals[hover!][k] / (g.tot[hover!] || 1)) * 100)}%`
						: formatY(g.vals[hover!][k])
				}))}
			/>
		{/if}
	{/snippet}
</ChartFrame>
