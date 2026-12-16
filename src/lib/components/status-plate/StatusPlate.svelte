<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../../styles/evangelion-sync.css';
	import type { EvaStatusPlateProps, EvaStatusTone } from './types.js';

	const DEFAULT_LABEL: Record<EvaStatusTone, string> = {
		neutral: 'STANDBY',
		ok: 'NOMINAL',
		warn: 'WARNING',
		alert: 'ALERT'
	};

	let {
		tone = 'neutral',
		label,
		labelJp,
		live = true,
		class: className,
		...rest
	}: EvaStatusPlateProps = $props();

	const text = $derived(label === undefined ? DEFAULT_LABEL[tone] : label);
</script>

{#snippet part(p: string | Snippet)}
	{#if typeof p === 'string'}{p}{:else}{@render p()}{/if}
{/snippet}

<div
	role={live ? 'status' : undefined}
	aria-live={live ? 'polite' : undefined}
	{...rest}
	class={['eu-sync-plate', 'eu-sync-part', className]}
	data-tone={tone}
>
	{#if text != null}{@render part(text)}{/if}{#if labelJp != null}{#if text != null}{' '}{/if}<i>
			{@render part(labelJp)}
		</i>{/if}
</div>
