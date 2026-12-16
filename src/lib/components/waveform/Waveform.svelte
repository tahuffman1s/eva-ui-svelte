<script lang="ts">
	import '../../styles/evangelion-waveform.css';
	import { untrack, type Snippet } from 'svelte';
	import { getEva, HARMONICS_SKIN } from '../../core/theme.js';
	import { colorStyle, toneColor } from './colors.js';
	import { startWaveform, type WaveformOptions } from './renderer.js';
	import type { EvaWaveformLegendItem, EvaWaveformProps, EvaWaveformReadout } from './types.js';
	import { signed } from './wave.js';

	let {
		phase = 12,
		tolerance = 22,
		reference = false,
		amplitude = 0.36,
		speed = 1,
		cycles = 1.25,
		paused = false,
		axis = true,
		ticks,
		grid = true,
		rails = true,
		title,
		subtitle,
		readout,
		legend,
		header = true,
		colors,
		height,
		ariaLabel,
		class: className,
		style,
		...rest
	}: EvaWaveformProps = $props();

	const eva = getEva();
	const options = $derived<WaveformOptions>({
		phase,
		tolerance,
		reference,
		amplitude,
		speed,
		cycles,
		paused,
		axis,
		grid,
		rails,
		tickMin: ticks?.min ?? -5,
		tickMax: ticks?.max ?? 5,
		tickStep: ticks?.step ?? 1,
		tickFormat: ticks?.format ?? signed,
		theme: eva.theme
	});

	const rootStyle = $derived([colorStyle(colors), style].filter(Boolean).join(' ') || undefined);
	const alert = $derived(!reference && Math.abs(phase) > tolerance);
	const box = $derived<EvaWaveformReadout | undefined>(
		readout === true ? { label: 'PHASE' } : readout || undefined
	);
	const showHeader = $derived(header && Boolean(title || subtitle || box));
	const items = $derived.by((): EvaWaveformLegendItem[] => {
		if (Array.isArray(legend)) return legend;
		if (!legend) return [];
		const carrier: EvaWaveformLegendItem = { label: 'CARRIER', tone: 'carrier' };
		if (reference) return [{ label: 'REFERENCE', tone: 'reference' }, carrier];
		return [{ label: 'SIGNAL', tone: 'signal' }, { label: 'OFFSET', tone: 'offset' }, carrier];
	});

	function wave(canvas: HTMLCanvasElement) {
		const renderer = untrack(() => startWaveform(canvas, () => options));
		$effect(() => {
			void options;
			void rootStyle;
			untrack(renderer.refresh);
		});
		return renderer.stop;
	}
</script>

{#snippet text(content: string | number | Snippet)}
	{#if typeof content === 'function'}{@render content()}{:else}{content}{/if}
{/snippet}

<div
	{...rest}
	class={['eu-wf', className]}
	data-chrome={showHeader || items.length > 0 || undefined}
	data-alert={alert || undefined}
	style={rootStyle}
>
	{#if showHeader}
		<div class="eu-wf-head">
			{#if title || subtitle}
				<div class="eu-wf-titles">
					{#if title}<div class="eu-wf-title">{@render text(title)}</div>{/if}
					{#if subtitle}<div class="eu-wf-sub">{@render text(subtitle)}</div>{/if}
				</div>
			{/if}
			{#if box}
				<div class="eu-wf-readout" aria-live="polite">
					{#if box.label}<span class="eu-wf-readout-lbl">{@render text(box.label)}</span>{/if}
					<span class="eu-wf-readout-val">
						{@render text(box.value ?? signed(phase))}{#if box.unit}<small>
								{@render text(box.unit)}
							</small>{/if}
					</span>
				</div>
			{/if}
		</div>
	{/if}
	<div
		class="eu-wf-plot"
		style:height={typeof height === 'number' ? `${height}px` : height}
		style:flex={height === undefined ? undefined : 'none'}
	>
		<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
		<canvas
			class="eu-wf-canvas"
			data-bloom
			role="img"
			aria-label={ariaLabel ??
				(typeof title === 'string' ? `${title}: live waveform` : 'Live dual-phase waveform')}
			{@attach wave}
		></canvas>
	</div>
	{#if items.length > 0}
		<div class="eu-wf-legend">
			{#each items as item, i (i)}
				<span>
					<i
						style:background={item.color ??
							toneColor(item.tone ?? 'signal', HARMONICS_SKIN[eva.theme], alert)}
						aria-hidden="true"
					></i>
					{@render text(item.label)}
				</span>
			{/each}
		</div>
	{/if}
</div>
