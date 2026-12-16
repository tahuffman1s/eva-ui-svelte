<script lang="ts">
	import type { EvaInputProps } from './types.js';

	let {
		value = $bindable(''),
		onValueChange,
		clearable = false,
		clearLabel = 'CLR',
		ref = $bindable(null),
		class: className,
		disabled,
		...rest
	}: EvaInputProps = $props();

	function clear() {
		value = '';
		onValueChange?.('');
		ref?.focus();
	}
</script>

<div class="eu-input-group">
	<input
		{...rest}
		bind:this={ref}
		bind:value
		{disabled}
		class={['eu-input', className]}
		data-filled={value ? '' : undefined}
		oninput={(e) => {
			rest.oninput?.(e);
			onValueChange?.(e.currentTarget.value);
		}}
	/>
	{#if clearable && value}
		<button type="button" class="eu-input-clear" {disabled} onclick={clear}>{clearLabel}</button>
	{/if}
</div>
