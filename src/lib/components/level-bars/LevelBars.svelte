<script lang="ts">
	import '../../styles/evangelion-meter.css';
	import { clamp01, columnState } from './levelBars.js';
	import type { EvaLevelBarsProps } from './types.js';

	let {
		columns,
		segments = 8,
		max = 100,
		threshold,
		thresholdLine = true,
		thresholdLabel,
		label,
		labels = true,
		box = false,
		class: className,
		'aria-label': ariaLabel,
		...rest
	}: EvaLevelBarsProps = $props();

	const n = $derived(Math.max(1, Math.round(segments)));
	const limit = $derived(threshold === undefined ? undefined : clamp01(threshold / (max || 1)));
	const states = $derived(columns.map((c) => columnState(c, max, n, limit)));
	const showLabels = $derived(
		labels && columns.some((c) => c.label !== undefined && c.label !== null)
	);
	const textLabel = $derived(typeof label === 'string' ? label : undefined);
</script>

{#snippet content(node: string | import('svelte').Snippet | undefined)}
	{#if typeof node === 'string'}{node}{:else if node}{@render node()}{/if}
{/snippet}

<div
	{...rest}
	role="group"
	aria-label={textLabel ?? ariaLabel}
	class={['eu-mtr eu-mtr-lb', box && 'eu-life-box eu-mtr-box', className]}
>
	{#if label || thresholdLabel}
		<div class="eu-life-head" aria-hidden={textLabel ? 'true' : undefined}>
			<span>{@render content(label)}</span>
			{#if thresholdLabel}<span class="eu-txt-alert">{@render content(thresholdLabel)}</span>{/if}
		</div>
	{/if}

	<div class="eu-mtr-lb-plot">
		{#if limit !== undefined && thresholdLine}
			<div
				class="eu-safety-line"
				style:bottom="{(limit * 100).toFixed(3)}%"
				aria-hidden="true"
			></div>
		{/if}
		{#each columns as c, ci (c.key)}
			{@const s = states[ci]}
			<div
				role="meter"
				aria-label={typeof c.label === 'string' ? c.label : c.key}
				aria-valuemin={0}
				aria-valuemax={s.max}
				aria-valuenow={Math.min(s.max, Math.max(0, c.value))}
				aria-valuetext={s.below ? `${s.percentText}, below threshold` : s.percentText}
				class="eu-life-segs"
				data-tone={s.custom}
			>
				{#each { length: n } as _, i (i)}
					<span
						class="eu-life-seg"
						data-lit={n - i <= s.lit ? 'true' : 'false'}
						data-bad={s.bad ? 'true' : 'false'}
						data-tone={s.custom}
					></span>
				{/each}
			</div>
		{/each}
	</div>

	{#if showLabels}
		<div class="eu-mtr-lb-labels" aria-hidden="true">
			{#each columns as c, ci (c.key)}
				{@const s = states[ci]}
				<span class="eu-life-lbl" data-bad={s.bad ? 'true' : 'false'} data-tone={s.custom}>
					{@render content(c.label)}
				</span>
			{/each}
		</div>
	{/if}
</div>
