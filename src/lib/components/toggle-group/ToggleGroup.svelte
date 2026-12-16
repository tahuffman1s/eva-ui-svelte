<script lang="ts">
	import { ToggleGroup } from 'bits-ui';
	import type { EvaToggleGroupProps } from './types.js';

	let {
		items,
		value = $bindable([]),
		multiple = false,
		onValueChange,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaToggleGroupProps = $props();

	function set(next: string[]) {
		// Single mode keeps only the toggle that was just pressed.
		value = multiple ? next : next.filter((v) => !value.includes(v)).slice(0, 1);
		onValueChange?.(value);
	}
</script>

<ToggleGroup.Root
	{...rest}
	type="multiple"
	bind:ref
	bind:value={() => value, set}
	class={['eu-toggle-group', className]}
>
	{#each items as item (item.value)}
		<ToggleGroup.Item
			value={item.value}
			disabled={item.disabled}
			class="eu-toggle"
			aria-pressed={value.includes(item.value)}
			data-pressed={value.includes(item.value) ? '' : undefined}
		>
			{item.label}
		</ToggleGroup.Item>
	{/each}
</ToggleGroup.Root>
