<script lang="ts">
	import { Tabs } from 'bits-ui';
	import type { EvaTabsProps } from './types.js';

	let {
		items,
		value = $bindable(''),
		onValueChange,
		label,
		panel,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaTabsProps = $props();

	// Start on the first tab when no value is given.
	$effect.pre(() => {
		if (!value && items.length) value = items[0].value;
	});
</script>

<Tabs.Root {...rest} bind:ref bind:value {onValueChange} class={['eu-tabs', className]}>
	<Tabs.List class="eu-tablist" aria-label={label}>
		{#each items as item (item.value)}
			<Tabs.Trigger value={item.value} disabled={item.disabled} class="eu-tab">
				{item.label}
			</Tabs.Trigger>
		{/each}
	</Tabs.List>
	{#each items as item (item.value)}
		<Tabs.Content value={item.value} class="eu-tabpanel">
			{@render panel({ item })}
		</Tabs.Content>
	{/each}
</Tabs.Root>
