<script lang="ts">
	import { Accordion } from 'bits-ui';
	import type { EvaAccordionProps } from './types.js';

	let {
		items,
		value = $bindable([]),
		multiple = false,
		onValueChange,
		panel,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaAccordionProps = $props();

	function set(next: string[]) {
		// Single mode keeps only the item that was just opened, or nothing when it closes.
		value = multiple ? next : next.filter((v) => !value.includes(v)).slice(0, 1);
		onValueChange?.(value);
	}
</script>

<Accordion.Root
	{...rest}
	type="multiple"
	bind:ref
	bind:value={() => value, set}
	class={['eu-accordion', className]}
>
	{#each items as item, i (item.value)}
		<Accordion.Item value={item.value} disabled={item.disabled} class="eu-acc-item">
			<Accordion.Header class="eu-acc-header">
				<Accordion.Trigger class="eu-acc-trigger">
					<span class="eu-acc-num">{String(i + 1).padStart(2, '0')}</span>
					<span class="eu-acc-title">{item.title}</span>
					<span class="eu-acc-jp" lang="ja" aria-hidden="true">{item.jp}</span>
					<span class="eu-acc-chevron" aria-hidden="true">▸</span>
				</Accordion.Trigger>
			</Accordion.Header>
			<Accordion.Content class="eu-acc-panel">
				{#if panel}{@render panel({ item })}{:else}{item.content}{/if}
			</Accordion.Content>
		</Accordion.Item>
	{/each}
</Accordion.Root>
