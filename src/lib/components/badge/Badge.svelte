<script lang="ts">
	import type { EvaBadgeProps } from './types.js';

	let {
		variant = 'amber',
		ref = $bindable(null),
		class: className,
		children,
		...rest
	}: EvaBadgeProps = $props();
</script>

<span {...rest} bind:this={ref} class={['eu-badge', className]} data-variant={variant}>
	{@render children?.()}
</span>
