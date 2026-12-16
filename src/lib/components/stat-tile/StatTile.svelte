<script lang="ts">
	import '../../styles/evangelion-sync.css';
	import type { EvaStatTileProps } from './types.js';

	let {
		label,
		labelJp,
		value,
		unit,
		caption,
		tone = 'default',
		class: className,
		...rest
	}: EvaStatTileProps = $props();
</script>

{#snippet text(part: string | import('svelte').Snippet)}
	{#if typeof part === 'string'}{part}{:else}{@render part()}{/if}
{/snippet}

<div {...rest} class={['eu-sync-ro', 'eu-sync-part', className]} data-tone={tone}>
	{#if label != null || labelJp != null}
		<span class="eu-sync-ro-k">
			{#if label != null}{@render text(label)}{/if}{#if labelJp != null}{#if label != null}
					{' '}{/if}<i>{@render text(labelJp)}</i>{/if}
		</span>
	{/if}
	{#if value != null || unit != null}
		<span class="eu-sync-ro-v" data-bloom="text">
			{#if value != null}<b>{@render text(value)}</b>{/if}
			{#if unit != null}<small>{@render text(unit)}</small>{/if}
		</span>
	{/if}
	{#if caption != null}<span class="eu-sync-ro-sub">{@render text(caption)}</span>{/if}
</div>
