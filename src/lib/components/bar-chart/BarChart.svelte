<script lang="ts">
	import '../../styles/evangelion-charts.css';
	import ChartFrame from '../area-chart/ChartFrame.svelte';
	import ChartTip from '../area-chart/ChartTip.svelte';
	import { defaultFormatX, defaultFormatY, sliceRange, toneOf } from '../area-chart/chart.js';
	import type { AreaTone } from '../area-chart/types.js';
	import { barGeometry } from './barGeometry.js';
	import { LIVE, REST, SPIKE_JITTER_MS, riseEnd, type SpikeClock } from './spike.js';
	import type { EvaBarChartProps } from './types.js';

	let {
		data,
		xKey,
		series,
		highlight = [],
		warn,
		alert,
		spike,
		spikeScale = 2.8,
		status,
		tags,
		axes = false,
		legend = false,
		height = 240,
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
	}: EvaBarChartProps = $props();

	const uid = $props.id();
	const CYCLE: AreaTone[] = ['mint', 'blue', 'amber', 'red'];
	const GRADIENTS: AreaTone[] = ['mint', 'blue', 'amber', 'red', 'grey'];

	// svelte-ignore state_referenced_locally
	let range = $state(ranges ? ranges[0].points : 0);
	let hover = $state<number | null>(null);
	let clock = $state<SpikeClock>(REST);

	const rows = $derived(sliceRange(data, range));
	const cols = $derived(rows.length);
	const offset = $derived(data.length - rows.length);
	const hi = $derived(new Set(highlight.map((i) => i - offset)));
	const tones = $derived(series.map((s, k) => toneOf(s, k, CYCLE)));

	// The spike's clock: "rise" lifts the columns one after another, "live" keeps them moving.
	$effect(() => {
		if (!spike) {
			clock = REST;
			return;
		}
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			clock = LIVE;
			return;
		}
		let raf = 0;
		let iv = 0;
		const t0 = performance.now();
		const end = riseEnd(cols);
		const go = () => {
			clock = LIVE;
			let tick = 0;
			iv = window.setInterval(() => {
				if (!document.hidden) clock = { phase: 'live', t: Infinity, tick: ++tick };
			}, SPIKE_JITTER_MS);
		};
		const frame = () => {
			const t = performance.now() - t0;
			if (t >= end) return go();
			clock = { phase: 'rise', t, tick: 0 };
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			window.clearInterval(iv);
		};
	});

	function onMove(e: PointerEvent, padL: number, band: number, n: number) {
		const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		const i = Math.floor((e.clientX - r.left - padL) / band);
		hover = i >= 0 && i < n ? i : null;
	}
</script>

<ChartFrame
	{...rest}
	class={['eu-bc', className]}
	data-spike={spike ? '' : undefined}
	{title}
	{titleJp}
	{description}
	{status}
	{ranges}
	bind:range
	{tags}
	{footer}
	{footerNote}
	legend={legend ? series.map((s, k) => ({ label: s.label, tone: tones[k] })) : undefined}
>
	{#snippet plot(width)}
		{@const g = barGeometry({
			rows,
			series,
			width,
			height,
			axes,
			highlight: hi,
			warn,
			alert,
			spike,
			spikeScale,
			clock
		})}
		{@const hx = hover != null ? g.x0(hover) + g.band / 2 : 0}
		{#key range}
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<svg
				{width}
				{height}
				viewBox="0 0 {width} {height}"
				data-bloom="true"
				role="img"
				aria-label={title ?? 'Bar chart'}
				onpointermove={(e) => onMove(e, g.padL, g.band, g.n)}
				onpointerleave={() => (hover = null)}
			>
				<defs>
					<clipPath id="{uid}-clip">
						<rect x={g.padL} y="0" width={g.iw} height={g.base} />
					</clipPath>
					{#each GRADIENTS as tone (tone)}
						<linearGradient id="{uid}-{tone}" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" class="eu-bc-stop-top" data-tone={tone} />
							<stop offset="1" class="eu-bc-stop-low" data-tone={tone} />
						</linearGradient>
					{/each}
				</defs>

				{#each g.yTicks as t, i (i)}
					<line class="eu-ac-grid" x1={g.padL} x2={width - 6} y1={g.y(t)} y2={g.y(t)} />
				{/each}
				{#if axes}
					{#each g.yTicks as t, i (i)}
						<text
							class="eu-ac-tick"
							x={g.padL - 8}
							y={g.y(t)}
							text-anchor="end"
							dominant-baseline="central"
						>
							{formatY(t)}
						</text>
					{/each}
				{/if}

				{#if hover != null}
					<rect class="eu-bc-hover" x={g.x0(hover)} y={g.padT} width={g.band} height={g.ih} />
				{/if}

				<!-- shadcn bars (Modern, Mono) -->
				<g class="eu-bc-bars">
					{#each g.bars as col, i (i)}
						{#each col as b, k (k)}
							<rect
								class="eu-bc-bar"
								data-tone={hi.has(i) ? 'amber' : tones[k]}
								data-level={g.level(i)}
								data-top={k === col.length - 1 ? '' : undefined}
								x={b.x}
								width={b.w}
								rx={k === col.length - 1 ? 4 : 0}
								style="y:{b.y}px;height:{Math.max(0, b.h)}px;--i:{i}"
							/>
						{/each}
					{/each}
					{#each g.impacts as i (i)}
						<rect
							class="eu-bc-impact"
							x={g.bars[i][0].x}
							width={g.bars[i][0].w}
							y="0"
							height={g.padT + g.ih * 0.08}
						/>
					{/each}
				</g>

				<!-- the energy plate (Original) -->
				<g class="eu-bc-plate" clip-path="url(#{uid}-clip)">
					<g>
						<g class="eu-bc-guides">
							{#each g.guides as gx (gx)}
								<line x1={gx} x2={gx} y1={g.padT + 16} y2={g.base} />
							{/each}
						</g>
						<g class="eu-bc-ruler">
							{#each g.topTicks as t (t.x)}
								{#if !t.skip}
									<line
										data-major={t.major ? '' : undefined}
										x1={t.x}
										x2={t.x}
										y1={g.padT}
										y2={g.padT + (t.major ? 11 : 8)}
									/>
								{/if}
							{/each}
						</g>
						<g class="eu-bc-rise">
							{#each g.plate as c (`${c.i}-${c.k}`)}
								{@const lv = g.level(c.i)}
								{@const tone = lv === 'alert' ? 'red' : lv === 'warn' ? 'amber' : tones[c.k]}
								<rect
									class="eu-bc-step"
									data-level={lv}
									x={c.x}
									width={c.w}
									fill="url(#{uid}-{tone})"
									style="y:{c.y}px;height:{Math.max(0, c.h)}px;--i:{c.i}"
								/>
							{/each}
						</g>
						{#each g.impacts as i (i)}
							<rect
								class="eu-bc-impact"
								x={g.x0(i) - 0.3}
								width={g.band + 0.6}
								y="0"
								height={g.padT + g.ih * 0.08}
							/>
						{/each}
						<g class="eu-bc-caps">
							{#each g.caps as c (c.i)}
								{#each c.pills as p, j (j)}
									<rect
										class="eu-bc-cap"
										x={p.x}
										y={p.y}
										width={p.w}
										height={p.h}
										rx={p.h / 2}
										style="--j:{j}"
									/>
								{/each}
							{/each}
						</g>
					</g>
				</g>

				{#if spike !== undefined}
					<line
						class="eu-bc-ceiling"
						data-hit={g.ceilingHit ? '' : undefined}
						x1={g.padL}
						x2={g.padL + g.iw}
						y1={g.padT}
						y2={g.padT}
					/>
				{/if}

				<!-- the floor: a mint tick ruler (Original), a hairline (Modern, Mono) -->
				<g class="eu-bc-axis">
					<line
						class="eu-bc-axis-line"
						x1={g.padL}
						x2={g.padL + g.iw}
						y1={g.base + 1}
						y2={g.base + 1}
					/>
					<line
						class="eu-bc-axis-line2"
						x1={g.padL}
						x2={g.padL + g.iw}
						y1={g.base + 12}
						y2={g.base + 12}
					/>
					{#each g.axisTicks as t (t.x)}
						<line
							class="eu-bc-axis-tick"
							data-major={t.major ? '' : undefined}
							x1={t.x}
							x2={t.x}
							y1={g.base + (t.major ? 2 : 5)}
							y2={g.base + (t.major ? 12 : 9)}
						/>
					{/each}
				</g>
				{#each rows as r, i (i)}
					{#if i % g.every === 0}
						<text
							class="eu-ac-tick eu-bc-xlabel"
							x={g.x0(i) + g.band / 2}
							y={height - 8}
							text-anchor="middle"
						>
							{formatX(r[xKey])}
						</text>
					{/if}
				{/each}
			</svg>
		{/key}
		{#if hover != null && rows[hover]}
			<ChartTip
				x={formatX(rows[hover][xKey])}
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
