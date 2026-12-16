<script lang="ts">
	import '../../styles/evangelion-meter.css';
	import { gaugeText, percentOf } from './gauge.js';
	import type { EvaProgressProps } from './types.js';

	let {
		value = null,
		min = 0,
		max = 100,
		label,
		showValue = false,
		formatValue,
		tone = 'mint',
		size = 'md',
		indeterminate = false,
		box = false,
		class: className,
		'aria-label': ariaLabel,
		...rest
	}: EvaProgressProps = $props();

	const uid = $props.id();
	const current = $derived(indeterminate ? null : value);
	const text = $derived(current === null ? '' : gaugeText(current, min, max, formatValue));
</script>

<div
	{...rest}
	role="progressbar"
	aria-valuemin={min}
	aria-valuemax={max}
	aria-valuenow={current ?? undefined}
	aria-label={label ? undefined : (ariaLabel ?? 'Progress')}
	aria-labelledby={label ? `${uid}-label` : undefined}
	aria-valuetext={current === null ? undefined : text}
	class={['eu-progress eu-mtr', box && 'eu-life-box eu-mtr-box', className]}
	data-tone={tone}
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
	<div
		class="eu-prog-track"
		data-size={size}
		data-indeterminate={current === null ? '' : undefined}
	>
		<div
			class="eu-prog-fill eu-mtr-fill"
			data-indeterminate={current === null ? '' : undefined}
			style:width={current === null ? undefined : `${percentOf(current, min, max)}%`}
		></div>
	</div>
</div>
