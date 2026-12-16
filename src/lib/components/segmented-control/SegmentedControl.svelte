<script lang="ts">
	import { RadioGroup } from 'bits-ui';
	import type { EvaSegmentedControlProps } from './types.js';

	let {
		items,
		value = $bindable(''),
		onValueChange,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaSegmentedControlProps = $props();
</script>

<RadioGroup.Root
	{...rest}
	bind:ref
	bind:value
	{onValueChange}
	orientation="horizontal"
	class={['eu-seg', className]}
>
	{#each items as item (item.value)}
		<RadioGroup.Item
			value={item.value}
			disabled={item.disabled}
			class="eu-seg-item"
			data-tone={item.tone && item.tone !== 'default' ? item.tone : undefined}
			data-selected={value === item.value ? '' : undefined}
		>
			{item.label}
		</RadioGroup.Item>
	{/each}
</RadioGroup.Root>
