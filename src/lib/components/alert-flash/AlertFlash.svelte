<script lang="ts">
	import { Portal } from 'bits-ui';
	import { untrack } from 'svelte';
	import '../../styles/evangelion-alert-flash.css';
	import { getEva } from '../../core/theme.js';
	import { clampRate, DEFAULTS, flashVars } from './flash.js';
	import type { EvaAlertFlashProps } from './types.js';

	let {
		variant = 'emergency',
		open = true,
		word,
		jp,
		tag,
		speed,
		align = 'marquee',
		rate,
		duration,
		onDone,
		contained = false,
		class: className,
		style,
		...rest
	}: EvaAlertFlashProps = $props();

	const eva = getEva();
	const d = $derived(DEFAULTS[variant]);
	const w = $derived(word ?? d.word);
	const j = $derived(jp ?? d.jp);
	const t = $derived(tag ?? d.tag);
	const sp = $derived(Math.max(0, speed ?? d.speed));
	const hz = $derived(clampRate(rate, d.rate));
	const centered = $derived(align === 'center');
	const vars = $derived(flashVars(hz, sp));
	const words = $derived(Array.from({ length: centered ? 1 : 6 }, (_, i) => i));

	$effect(() => {
		if (!open || !duration) return;
		const id = window.setTimeout(() => untrack(() => onDone?.()), duration);
		return () => window.clearTimeout(id);
	});

	// Full screen, it behaves like the Emergency overlay: the page behind it
	// holds still and Escape dismisses it early.
	$effect(() => {
		if (!open || contained) return;
		const root = document.documentElement;
		const prev = root.style.overflow;
		root.style.overflow = 'hidden';
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') untrack(() => onDone?.());
		};
		window.addEventListener('keydown', onKey);
		return () => {
			root.style.overflow = prev;
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

{#snippet wordsList()}
	{#each words as i (i)}<span class="eu-af-word" data-bloom="text">{w}</span>{/each}
{/snippet}
{#snippet plates(n: number)}
	{#each Array.from({ length: n }, (_, i) => i) as i (i)}
		<span class="eu-af-plate" data-bloom="text" lang="ja">{j}</span>
	{/each}
{/snippet}

{#snippet card()}
	<div
		{...rest}
		class={['eu-af', className]}
		data-variant={variant}
		data-contained={contained ? '' : undefined}
		data-bloom-cover={contained ? undefined : ''}
		data-still={sp === 0 || centered ? '' : undefined}
		data-align={centered ? 'center' : undefined}
		role="alert"
		aria-label="{w} {j}"
		style="--af-blink:{vars.blink};--af-scroll:{vars.scroll};{style ?? ''}"
	>
		{#if variant === 'emergency'}
			<div class="eu-af-row eu-af-row-top">
				<div class="eu-af-chev eu-af-blinker" data-dir="up"></div>
				<div class="eu-af-plates eu-af-drift-r">{@render plates(8)}</div>
			</div>
			<div class="eu-af-band" data-bloom="">
				<div class="eu-af-track">{@render wordsList()}</div>
			</div>
			<div class="eu-af-row eu-af-row-bot">
				<div class="eu-af-chev eu-af-blinker" data-dir="down"></div>
				<div class="eu-af-plates eu-af-drift-r">{@render plates(8)}</div>
			</div>
		{:else if variant === 'danger'}
			<span class="eu-af-tag eu-af-blinker" data-corner="tl">{t}</span>
			<div class="eu-af-plates eu-af-plates-solo">{@render plates(1)}</div>
			<div class="eu-af-band" data-bloom="">
				<!-- The word blinks on the beat while its track scrolls: two
				     elements, so neither animation overrides the other. -->
				<div class="eu-af-blinker">
					<div class="eu-af-track">{@render wordsList()}</div>
				</div>
			</div>
			<div class="eu-af-plates eu-af-plates-solo">{@render plates(1)}</div>
			<span class="eu-af-tag eu-af-blinker" data-corner="br">{t}</span>
		{:else}
			<div class="eu-af-tape" data-dir="in" data-bloom="">
				<span class="eu-af-diamond" data-bloom=""></span>
			</div>
			<div class="eu-af-band" data-bloom="">
				<div class="eu-af-fader">
					<div class="eu-af-track">{@render wordsList()}</div>
				</div>
				<div class="eu-af-caution" aria-hidden="true">
					<span class="eu-af-caution-bar" data-bloom=""></span>
					<span class="eu-af-caution-tag" data-bloom="text">{t}</span>
				</div>
			</div>
			<div class="eu-af-tape" data-dir="in" data-bloom="">
				<span class="eu-af-diamond" data-bloom=""></span>
			</div>
		{/if}
	</div>
{/snippet}

{#if open}
	{#if contained}
		{@render card()}
	{:else}
		<Portal to={eva.shell}>{@render card()}</Portal>
	{/if}
{/if}
