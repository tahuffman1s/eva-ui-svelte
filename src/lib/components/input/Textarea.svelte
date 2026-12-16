<script lang="ts">
	import type { EvaTextareaProps } from './types.js';

	let {
		value = $bindable(''),
		onValueChange,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaTextareaProps = $props();
</script>

<textarea
	{...rest}
	bind:this={ref}
	bind:value
	class={['eu-textarea', className]}
	data-filled={value ? '' : undefined}
	oninput={(e) => {
		rest.oninput?.(e);
		onValueChange?.(e.currentTarget.value);
	}}></textarea>
