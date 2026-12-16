<script lang="ts">
	import { Select } from 'bits-ui';
	import { getEva } from '../../core/theme.js';
	import type { EvaSelectProps } from './types.js';

	let {
		items,
		value = $bindable(''),
		onValueChange,
		open = $bindable(false),
		placeholder = 'SELECT',
		disabled = false,
		name,
		'aria-label': ariaLabel,
		triggerClass,
		sideOffset = 4,
		class: className,
		...rest
	}: EvaSelectProps = $props();

	const eva = getEva();
	const selected = $derived(items.find((item) => item.value === value));
</script>

<Select.Root type="single" bind:value bind:open {onValueChange} {items} {disabled} {name}>
	<Select.Trigger class={['eu-select-trigger', triggerClass]} aria-label={ariaLabel}>
		<span>{selected?.label ?? placeholder}</span>
		<span aria-hidden="true">▾</span>
	</Select.Trigger>
	<Select.Portal to={eva.shell}>
		<Select.Content
			{...rest}
			{sideOffset}
			class={['eu-select-content', className]}
			style="--anchor-width: var(--bits-select-anchor-width)"
		>
			<Select.Viewport class="eu-select-list">
				{#each items as item (item.value)}
					<Select.Item
						value={item.value}
						label={item.label}
						disabled={item.disabled}
						class="eu-select-item"
					>
						{#snippet children({ selected })}
							<span class="eu-select-ind" aria-hidden="true">{selected ? '▶' : ''}</span>
							<span>{item.label}</span>
							{#if item.jp}
								<span class="eu-select-jp" lang="ja" aria-hidden="true">{item.jp}</span>
							{/if}
						{/snippet}
					</Select.Item>
				{/each}
			</Select.Viewport>
		</Select.Content>
	</Select.Portal>
</Select.Root>
