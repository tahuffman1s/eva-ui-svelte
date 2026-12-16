<script lang="ts">
	import type { EvaToastProps } from './types.js';

	let {
		variant = 'amber',
		role = 'status',
		jp,
		onDismiss,
		class: className,
		children,
		...rest
	}: EvaToastProps = $props();
</script>

<div {...rest} class={['eu-toast', className]} data-variant={variant} {role}>
	{#if jp}<span class="eu-toast-jp" lang="ja" aria-hidden="true">{jp}</span>{:else}<span
		></span>{/if}
	<span class="eu-toast-msg">{@render children?.()}</span>
	{#if onDismiss}
		<button type="button" class="eu-toast-x" aria-label="Dismiss notification" onclick={onDismiss}>
			×
		</button>
	{:else}<span></span>{/if}
</div>
