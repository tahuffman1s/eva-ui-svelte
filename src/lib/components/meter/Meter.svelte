<script lang="ts">
	import '../../styles/evangelion-meter.css';
	import { clamp, gaugeText } from '../progress/gauge.js';
	import { LEVEL_TONE, litCells, meterLevel, tickCount } from './meter.js';
	import type { EvaMeterProps } from './types.js';

	let {
		value,
		min = 0,
		max = 100,
		low,
		high,
		optimum,
		label,
		showValue = false,
		formatValue,
		ticks = false,
		segments,
		tone,
		marks,
		size = 'md',
		box = false,
		class: className,
		'aria-label': ariaLabel,
		...rest
	}: EvaMeterProps = $props();

	const uid = $props.id();
	const level = $derived(meterLevel(value, { min, max, low, high, optimum }));
	const span = $derived(max - min || 1);
	const pct = (n: number) => `${(clamp((n - min) / span, 0, 1) * 100).toFixed(3)}%`;
	const text = $derived(gaugeText(value, min, max, formatValue));
	const showMarks = $derived(marks ?? (low !== undefined || high !== undefined));
	const markAt = $derived(
		[low, high].filter((n): n is number => n !== undefined && n > min && n < max)
	);
	const intervals = $derived(tickCount(ticks));
	const cells = $derived(segments && segments > 0 ? Math.round(segments) : 0);
	const lit = $derived(litCells(value, min, max, cells));
</script>

<div
	{...rest}
	role="meter"
	aria-valuemin={min}
	aria-valuemax={max}
	aria-valuenow={clamp(value, min, max)}
	aria-valuetext={text}
	aria-label={label ? undefined : (ariaLabel ?? 'Meter')}
	aria-labelledby={label ? `${uid}-label` : undefined}
	class={['eu-progress eu-mtr', box && 'eu-life-box eu-mtr-box', className]}
	data-tone={tone ?? LEVEL_TONE[level]}
	data-level={level}
>
	{#if label || showValue}
		<div class="eu-prog-head">
			{#if label}
				<span class="eu-field-label" id="{uid}-label">
					{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}
				</span>
			{/if}
			{#if showValue}<span class="eu-ctrl-val eu-mtr-val">{text}</span>{/if}
		</div>
	{/if}
	<div class="eu-mtr-rail">
		{#if cells}
			<div class="eu-mtr-cells" data-size={size}>
				{#each { length: cells } as _, i (i)}
					<span class="eu-mtr-cell" data-lit={i < lit ? '' : undefined}></span>
				{/each}
			</div>
		{:else}
			<div class="eu-prog-track" data-size={size}>
				<div class="eu-prog-fill eu-mtr-fill" style:width={pct(value)}></div>
			</div>
		{/if}
		{#if showMarks}
			{#each markAt as n (n)}
				<span class="eu-mtr-mark" style:inset-inline-start={pct(n)} aria-hidden="true"></span>
			{/each}
		{/if}
	</div>
	{#if intervals}
		<div class="eu-mtr-ticks" aria-hidden="true">
			{#each { length: intervals + 1 } as _, i (i)}
				<span
					class="eu-mtr-tick"
					data-major={i === 0 || i === intervals || i * 2 === intervals ? '' : undefined}
					style:inset-inline-start="{((i / intervals) * 100).toFixed(3)}%"
				></span>
			{/each}
		</div>
	{/if}
</div>
