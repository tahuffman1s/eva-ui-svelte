<script lang="ts">
	import CopyButton from './CopyButton.svelte';

	/** `html` comes from highlight.server.ts. `bare` drops the title bar for use inside a stage. */
	let { html, name, bare = false }: { html: string; name: string; bare?: boolean } = $props();
	let pre = $state<HTMLElement>();
</script>

{#snippet code()}
	<!-- Long lines scroll, so the block must take focus. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre class="site-pre" bind:this={pre} tabindex="0" role="region" aria-label={name}><code
			>{@html html}</code
		></pre>
{/snippet}

{#if bare}
	{@render code()}
{:else}
	<div class="site-code">
		<div class="site-bar">
			<span class="site-bar-name">{name}</span>
			<CopyButton text={() => pre?.textContent ?? ''} label="Copy {name}" />
		</div>
		{@render code()}
	</div>
{/if}
