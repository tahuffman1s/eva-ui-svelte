<script lang="ts">
	import { RadioGroup } from 'bits-ui';
	import type { EvaRadioGroupProps } from './types.js';

	let {
		items,
		value = $bindable(''),
		onValueChange,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaRadioGroupProps = $props();
</script>

<RadioGroup.Root
	{...rest}
	bind:ref
	bind:value
	{onValueChange}
	class={['eu-radio-group', className]}
>
	{#each items as item (item.value)}
		{@const checked = value === item.value}
		<label class="eu-radio-row">
			<RadioGroup.Item
				value={item.value}
				disabled={item.disabled}
				class="eu-radio-btn"
				data-checked={checked ? '' : undefined}
			>
				{#if checked}<span class="eu-radio-dot"></span>{/if}
			</RadioGroup.Item>
			<span class="eu-check-label">{item.label}</span>
			<span class="eu-check-jp" lang="ja" aria-hidden="true">{item.jp}</span>
		</label>
	{/each}
</RadioGroup.Root>
