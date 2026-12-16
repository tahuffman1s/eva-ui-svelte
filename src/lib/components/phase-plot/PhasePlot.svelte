<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { clamp, tickLabel } from '../sync-block/model.js';
	import { createPartModel } from '../sync-block/sync-model.svelte.js';
	import type { EvaPhasePlotProps } from './types.js';

	/* Geometry, viewBox units; the block lays this beside the scope at 470:480. */
	const W = 470;
	const H = 266;
	const FX0 = 16;
	const FX1 = 470;
	const F_AXIS = 226;
	const F_ROW0 = 38;
	const F_LEAD = 84;

	let props: EvaPhasePlotProps = $props();
	const model = createPartModel(() => props);
	const caption = $derived(props.caption === undefined ? 'PHASE CONVERGENCE' : props.caption);
	const captionJp = $derived(props.captionJp === undefined ? '位相収束' : props.captionJp);
	const unit = $derived(props.unit === undefined ? 'OFFSET Δφ °' : props.unit);
	const showLabels = $derived(props.showLabels ?? true);
	const showScale = $derived(props.showScale ?? true);
	const showLimit = $derived(props.showLimit ?? true);

	const ch = $derived(model.channels);
	const n = $derived(ch.length);
	const range = $derived(model.range);
	const threshold = $derived(model.threshold);
	const fanPitch = $derived(n > 1 ? Math.min(24, 136 / (n - 1)) : 0);
	const lead = $derived(showLabels ? F_LEAD : FX0);
	const fx = (deg: number) =>
		(FX0 + FX1) / 2 + (clamp(deg, -range, range) / range) * ((FX1 - FX0) / 2);

	const ticks = $derived.by(() => {
		const step = range <= 60 ? 10 : range <= 120 ? 15 : 30;
		const out: { v: number; major: boolean }[] = [];
		for (let v = -range; v <= range + 1e-9; v += step) {
			const r = Math.round(v);
			out.push({ v: r, major: r % (step * 2) === 0 });
		}
		return out;
	});

	const draw: Attachment<SVGSVGElement> = (svg) => {
		void ch;
		const r = range;
		const pitch = fanPitch;
		const x0 = lead;
		const x = (deg: number) => (FX0 + FX1) / 2 + (clamp(deg, -r, r) / r) * ((FX1 - FX0) / 2);
		const lines = Array.from(svg.querySelectorAll<SVGPathElement>('[data-sync-fan]'));
		const ends = Array.from(svg.querySelectorAll<SVGRectElement>('[data-sync-end]'));
		const unobserve = model.observe(svg);
		const unsubscribe = model.subscribe((f) => {
			for (let k = 0; k < f.offsets.length; k++) {
				const y = F_ROW0 + k * pitch;
				const bend = 150 + k * 6;
				const px = x(f.offsets[k]);
				lines[k]?.setAttribute('d', `M${x0} ${y.toFixed(1)}H${bend}L${px.toFixed(1)} ${F_AXIS}`);
				ends[k]?.setAttribute('x', (px - 3.5).toFixed(1));
			}
		});
		return () => {
			unsubscribe();
			unobserve();
		};
	};
</script>

<svg
	{@attach draw}
	data-bloom=""
	class={['eu-sync-svg', 'eu-sync-part', 'eu-sync-phase', props.class]}
	viewBox="0 0 {W} {H}"
	data-state={model.reading.state}
	role="img"
	aria-label={props.ariaLabel ??
		`${caption || 'Phase convergence'}: ${n} channels, limit ±${threshold} degrees`}
>
	{#if caption}
		<text class="eu-sync-cap" x={0} y={12}>
			{caption}{#if captionJp}{' '}<tspan class="eu-sync-cap-jp">{captionJp}</tspan>{/if}
		</text>
	{/if}
	{#if showLimit}
		<rect
			class="eu-sync-band"
			x={fx(-threshold)}
			y={F_AXIS - 10}
			width={fx(threshold) - fx(-threshold)}
			height={10}
		/>
		<line
			class="eu-sync-limit"
			x1={fx(-threshold)}
			x2={fx(-threshold)}
			y1={F_AXIS - 10}
			y2={F_AXIS + 6}
		/>
		<line
			class="eu-sync-limit"
			x1={fx(threshold)}
			x2={fx(threshold)}
			y1={F_AXIS - 10}
			y2={F_AXIS + 6}
		/>
	{/if}
	{#each ch as c, k (c.id)}
		<g class="eu-sync-fan-row" data-state={model.reading.states[c.id] ?? 'lock'}>
			{#if showLabels}
				<text class="eu-sync-lbl" x={0} y={F_ROW0 + k * fanPitch + 4}>{c.label}</text>
			{/if}
			<path class="eu-sync-fan" data-sync-fan="" />
			<rect
				class="eu-sync-end"
				data-sync-end=""
				x={fx(0) - 3.5}
				y={F_AXIS - 3.5}
				width={7}
				height={7}
			/>
		</g>
	{/each}
	<line class="eu-sync-axis" x1={FX0} x2={FX1} y1={F_AXIS} y2={F_AXIS} />
	{#if showScale}
		{#each ticks as { v, major } (v)}
			<g>
				<line
					class="eu-sync-tick"
					data-major={major ? '' : undefined}
					data-zero={v === 0 ? '' : undefined}
					x1={fx(v)}
					x2={fx(v)}
					y1={F_AXIS}
					y2={F_AXIS + (v === 0 ? 10 : major ? 7 : 4)}
				/>
				{#if major}
					<text
						class="eu-sync-num"
						data-zero={v === 0 ? '' : undefined}
						x={fx(v)}
						y={F_AXIS + 22}
						text-anchor="middle"
					>
						{tickLabel(v)}
					</text>
				{/if}
			</g>
		{/each}
	{/if}
	{#if unit}
		<text class="eu-sync-unit" x={FX1} y={12} text-anchor="end">{unit}</text>
	{/if}
</svg>
