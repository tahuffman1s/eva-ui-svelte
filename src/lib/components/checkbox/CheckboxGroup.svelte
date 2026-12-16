<script lang="ts">
	import { Checkbox } from 'bits-ui';
	import type { EvaCheckboxGroupProps } from './types.js';

	let {
		items,
		value = $bindable([]),
		onValueChange,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaCheckboxGroupProps = $props();
</script>

<Checkbox.Group {...rest} bind:ref bind:value {onValueChange} class={['eu-check-group', className]}>
	{#each items as item (item.value)}
		{@const checked = value.includes(item.value)}
		<label class="eu-check-row">
			<Checkbox.Root
				value={item.value}
				disabled={item.disabled}
				class="eu-check-box"
				data-checked={checked ? '' : undefined}
			>
				{#if checked}<span class="eu-check-ind" aria-hidden="true">■</span>{/if}
			</Checkbox.Root>
			<span class="eu-check-label">{item.label}</span>
			<span class="eu-check-jp" lang="ja" aria-hidden="true">{item.jp}</span>
		</label>
	{/each}
</Checkbox.Group>
