<script lang="ts">
	import '../../styles/evangelion-charts.css';
	import ChartFrame from '../area-chart/ChartFrame.svelte';
	import ChartTip from '../area-chart/ChartTip.svelte';
	import { defaultFormatX, nearestIndex, toneOf } from '../area-chart/chart.js';
	import type { AreaTone } from '../area-chart/types.js';
	import { lineGeometry } from './lineGeometry.js';
	import type { EvaLineChartProps } from './types.js';

	let {
		data,
		xKey,
		series,
		curve = 'natural',
		limit,
		alarm = ['NEAR LIMIT', 'DANGER'],
		status,
		ticks = 6,
		max,
		dots = false,
		legend = false,
		height = 260,
		title,
		titleJp,
		description,
		footer,
		footerNote,
		formatX = defaultFormatX,
		formatY = (v: number) =>
			Math.abs(v) >= 1000
				? `${(v / 1000).toFixed(1)}k`
				: Number.isInteger(v)
					? String(v)
					: v.toFixed(1),
		class: className,
		...rest
	}: EvaLineChartProps = $props();

	const CYCLE: AreaTone[] = ['amber', 'mint', 'blue', 'red'];
	let hover = $state<number | null>(null);
	const tones = $derived(series.map((s, k) => toneOf(s, k, CYCLE)));

	function onMove(e: PointerEvent, xs: number[]) {
		const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		hover = nearestIndex(xs, e.clientX - r.left);
	}
</script>

<ChartFrame
	{...rest}
	class={['eu-lc', className]}
	{title}
	{titleJp}
	{description}
	{status}
	{footer}
	{footerNote}
	legend={legend ? series.map((s, k) => ({ label: s.label, tone: tones[k] })) : undefined}
>
	{#snippet plot(width)}
		{@const g = lineGeometry({ data, series, width, height, limit, ticks, max, curve })}
		{@const hx = hover != null ? g.xs[hover] : 0}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<svg
			{width}
			{height}
			viewBox="0 0 {width} {height}"
			data-bloom="true"
			role="img"
			aria-label={title ?? 'Line chart'}
			onpointermove={(e) => onMove(e, g.xs)}
			onpointerleave={() => (hover = null)}
		>
			<!-- horizontal grid (Modern, Mono) -->
			{#each g.yTicks as t, i (i)}
				<line class="eu-ac-grid eu-lc-row" x1={g.padL} x2={width - 10} y1={g.y(t)} y2={g.y(t)} />
			{/each}
			<!-- column rules and + field (Original) -->
			<g class="eu-lc-cols">
				{#each g.cols as cx (cx)}
					<line x1={cx} x2={cx} y1={g.padT - 6} y2={g.base} />
				{/each}
			</g>
			<g class="eu-lc-cross">
				{#each g.crossX as cx (cx)}
					{#each g.yTicks.slice(1) as t (t)}
						{@const cy = g.y(t)}
						<path d="M{cx - 4},{cy}H{cx + 4}M{cx},{cy - 4}V{cy + 4}" />
					{/each}
				{/each}
			</g>
			<!-- the ruler: signed ticks down the left -->
			<g class="eu-lc-ruler">
				<line
					class="eu-lc-ruler-spine"
					x1={g.padL - 8}
					x2={g.padL - 8}
					y1={g.padT - 6}
					y2={g.base}
				/>
				{#each g.minor as my, i (i)}
					<line class="eu-lc-ruler-tick" x1={g.padL - 12} x2={g.padL - 8} y1={my} y2={my} />
				{/each}
			</g>
			{#each g.yTicks as t, i (i)}
				<text
					class="eu-ac-tick eu-lc-ylabel"
					x={g.padL - 14}
					y={g.y(t)}
					text-anchor="end"
					dominant-baseline="central"
				>
					{formatY(t)}
				</text>
			{/each}
			<line class="eu-lc-floor" x1={g.padL - 8} x2={width - 10} y1={g.base} y2={g.base} />
			{#each data as r, i (i)}
				{#if i % g.every === 0}
					<text
						class="eu-ac-tick eu-lc-xlabel"
						x={g.xs[i]}
						y={height - 6}
						text-anchor={i === 0 ? 'start' : 'middle'}
					>
						{formatX(r[xKey])}
					</text>
				{/if}
			{/each}

			{#if limit != null}
				<line class="eu-lc-limit" x1={g.padL} x2={width - 10} y1={g.y(limit)} y2={g.y(limit)} />
			{/if}

			{#each g.lines as pts, k (series[k].key)}
				<g class="eu-ac-series" data-tone={tones[k]}>
					<path class="eu-lc-line" d={g.paths[k]} pathLength="1" style="--k:{k}" />
					{#if dots}
						{#each pts as [px, py], i (i)}
							<circle class="eu-lc-dot" cx={px} cy={py} r="3" />
						{/each}
					{/if}
				</g>
			{/each}

			{#if hover != null}
				<g class="eu-ac-cursor">
					<line x1={hx} x2={hx} y1={g.padT} y2={g.base} />
					{#each g.lines as pts, k (series[k].key)}
						<circle cx={hx} cy={pts[hover][1]} r="3.5" data-tone={tones[k]} />
					{/each}
				</g>
			{/if}
		</svg>
		<div class="eu-lc-alarm" aria-live="polite">
			{#if g.tripped}
				{#each alarm as a (a)}<span>{a}</span>{/each}
			{/if}
		</div>
		{#if hover != null && data[hover]}
			<ChartTip
				x={formatX(data[hover][xKey])}
				{hx}
				{width}
				rows={series.map((s, k) => ({
					label: s.label,
					tone: tones[k],
					value: formatY(g.vals[hover!][k])
				}))}
			/>
		{/if}
	{/snippet}
</ChartFrame>
