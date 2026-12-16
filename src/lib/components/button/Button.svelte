<script lang="ts">
	import { Button } from 'bits-ui';
	import type { EvaButtonProps } from './types.js';

	let {
		variant = 'secondary',
		ref = $bindable(null),
		class: className,
		children,
		...rest
	}: EvaButtonProps = $props();
</script>

<Button.Root {...rest} bind:ref class={['eu-btn', className]} data-variant={variant}>
	{@render children?.()}
</Button.Root>
