<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { tickLabel } from '../sync-block/model.js';
	import { createPartModel } from '../sync-block/sync-model.svelte.js';
	import { NUM_Y, REF_PATH, SCOPE_H, SCOPE_W, SX0, SX1, SY0, SY1, tracePath } from './geometry.js';
	import type { EvaScopeProps } from './types.js';

	let props: EvaScopeProps = $props();
	const model = createPartModel(() => props);
	const caption = $derived(props.caption === undefined ? 'REFERENCE SCOPE' : props.caption);
	const captionJp = $derived(props.captionJp === undefined ? '基準波形' : props.captionJp);
	const unit = $derived(props.unit === undefined ? 'REF PHASE °' : props.unit);
	const showReference = $derived(props.showReference ?? true);
	const showGrid = $derived(props.showGrid ?? true);
	const showScale = $derived(props.showScale ?? true);
	const alarm = $derived(props.alarm === undefined ? 'OUT OF PHASE' : props.alarm);
	const alarmJp = $derived(props.alarmJp === undefined ? '位相逸脱' : props.alarmJp);
	const ch = $derived(model.channels);

	const gridX = Array.from({ length: 9 }, (_, i) => SX0 + (i * (SX1 - SX0)) / 8);
	const gridY = Array.from({ length: 5 }, (_, i) => SY0 + (i * (SY1 - SY0)) / 4);

	const draw: Attachment<SVGSVGElement> = (svg) => {
		const channels = ch;
		const frequency = model.frequency;
		const traces = Array.from(svg.querySelectorAll<SVGPathElement>('[data-sync-scope]'));
		const unobserve = model.observe(svg);
		const unsubscribe = model.subscribe((f) => {
			for (let k = 0; k < channels.length; k++) {
				traces[k]?.setAttribute(
					'd',
					tracePath(channels[k], k, frequency, f.offsets[k] ?? 0, f.loss, f.t, f.controlled)
				);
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
	class={['eu-sync-svg', 'eu-sync-part', 'eu-sync-scope', props.class]}
	viewBox="0 0 {SCOPE_W} {SCOPE_H}"
	data-state={model.reading.state}
	role="img"
	aria-label={props.ariaLabel ??
		`${caption || 'Reference scope'}: ${ch.length} channels against a reference`}
>
	{#if caption}
		<text class="eu-sync-cap" x={SX0} y={12}>
			{caption}{#if captionJp}{' '}<tspan class="eu-sync-cap-jp">{captionJp}</tspan>{/if}
		</text>
	{/if}
	<rect class="eu-sync-scope-bg" x={SX0} y={SY0} width={SX1 - SX0} height={SY1 - SY0} />
	{#if showGrid}
		{#each gridX as x, i (i)}
			<line
				class="eu-sync-grid"
				data-zero={i === 4 ? '' : undefined}
				x1={x}
				x2={x}
				y1={SY0}
				y2={SY1}
			/>
		{/each}
		{#each gridY as y, i (i)}
			<line
				class="eu-sync-grid"
				data-zero={i === 2 ? '' : undefined}
				x1={SX0}
				x2={SX1}
				y1={y}
				y2={y}
			/>
		{/each}
	{/if}
	{#if showReference}<path class="eu-sync-ref" d={REF_PATH} />{/if}
	{#each ch as c, k (c.id)}
		<path
			class="eu-sync-trace"
			data-sync-scope=""
			data-ch={k}
			data-state={model.reading.states[c.id] ?? 'lock'}
		/>
	{/each}
	<rect class="eu-sync-scope-frame" x={SX0} y={SY0} width={SX1 - SX0} height={SY1 - SY0} />
	{#if showScale}
		{#each gridX as x, i (i)}
			{#if i % 2 === 0}
				<text
					class="eu-sync-num"
					data-zero={i === 4 ? '' : undefined}
					{x}
					y={NUM_Y}
					text-anchor={i === 0 ? 'start' : i === 8 ? 'end' : 'middle'}
				>
					{tickLabel((i - 4) * 90)}
				</text>
			{/if}
		{/each}
	{/if}
	{#if unit}
		<text class="eu-sync-unit" x={SX1} y={12} text-anchor="end">{unit}</text>
	{/if}
	{#if alarm}
		<g class="eu-sync-alarm" transform="translate({SX0 + 12} {SY0 + 12})">
			<rect width={182} height={50} />
			<text x={10} y={22}>{alarm}</text>
			{#if alarmJp}<text class="eu-sync-alarm-jp" x={10} y={42}>{alarmJp}</text>{/if}
		</g>
	{/if}
</svg>
