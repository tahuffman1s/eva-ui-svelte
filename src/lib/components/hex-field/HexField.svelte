<script lang="ts">
	import '../../styles/evangelion-hex-field.css';
	import { untrack, type Snippet } from 'svelte';
	import { getEva } from '../../core/theme.js';
	import { startHexField, type HexFieldOptions } from './renderer.js';
	import type { EvaHexFieldProps } from './types.js';

	let {
		mode = 'operation',
		intensity = 74,
		label = true,
		eyebrow,
		title = 'FIELD ACTIVE',
		subtitle,
		nameplate,
		bands = true,
		frame = true,
		interactive = true,
		tags = [],
		alarm = null,
		spreadDuration = 8,
		spreadCurve = 'linear',
		spreadLoop = false,
		spreadProgress,
		ariaLabel,
		class: className,
		...rest
	}: EvaHexFieldProps = $props();

	const eva = getEva();
	const showTop = $derived(bands === true || bands === 'top');
	const showBottom = $derived(bands === true || bands === 'bottom');
	const options = $derived<HexFieldOptions>({
		mode,
		intensity,
		interactive,
		theme: eva.theme,
		spreadDuration,
		spreadCurve,
		spreadLoop,
		spreadProgress
	});

	function field(canvas: HTMLCanvasElement) {
		const renderer = untrack(() => startHexField(canvas, () => options));
		$effect(() => {
			void options;
			untrack(renderer.refresh);
		});
		return renderer.stop;
	}
</script>

{#snippet text(content: string | Snippet)}
	{#if typeof content === 'string'}{content}{:else}{@render content()}{/if}
{/snippet}

<div
	{...rest}
	class={['eu-atf', className]}
	data-mode={mode}
	data-frame={frame ? undefined : 'none'}
	data-bands={showTop && showBottom ? undefined : showTop ? 'top' : showBottom ? 'bottom' : 'none'}
>
	{#if showTop}
		<div class="eu-atf-band eu-atf-band-top" aria-hidden={nameplate ? undefined : 'true'}>
			{#if nameplate}
				<div class="eu-atf-nameplate"><span>{@render text(nameplate)}</span></div>
			{/if}
		</div>
	{/if}

	<div class="eu-atf-stage">
		<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
		<canvas
			class="eu-atf-canvas"
			data-bloom
			role="img"
			aria-label={ariaLabel ?? `Hex field, ${mode}, ${Math.round(intensity)}%`}
			{@attach field}
		></canvas>

		{#if label && (tags.length > 0 || alarm)}
			<div class="eu-atf-spread" aria-hidden="true">
				{#if tags.length > 0}
					<div class="eu-atf-tags">
						{#each tags as tag, i (i)}
							<div class="eu-atf-tag">
								<span class="eu-atf-tag-code">{tag.code}</span>
								<span class="eu-atf-tag-label">{tag.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				{#if alarm}
					<div class="eu-atf-alarm">
						{#if alarm.line}
							<span class="eu-atf-alarm-line">{@render text(alarm.line)}</span>
						{/if}
						<span class="eu-atf-alarm-word">{@render text(alarm.word)}</span>
					</div>
				{/if}
			</div>
		{/if}

		{#if label && (eyebrow || title || subtitle)}
			<div class="eu-atf-plate-outer" aria-live="polite">
				<div class="eu-atf-plate-inner">
					{#if eyebrow}<div class="eu-atf-unit">{@render text(eyebrow)}</div>{/if}
					{#if title}<div class="eu-atf-headline">{@render text(title)}</div>{/if}
					{#if title && subtitle}<div class="eu-atf-rule" aria-hidden="true"></div>{/if}
					{#if subtitle}<div class="eu-atf-subline">{@render text(subtitle)}</div>{/if}
				</div>
			</div>
		{/if}
	</div>

	{#if showBottom}<div class="eu-atf-band eu-atf-band-bot" aria-hidden="true"></div>{/if}
</div>
