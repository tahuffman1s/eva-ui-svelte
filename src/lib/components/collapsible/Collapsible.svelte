<script lang="ts">
	import { Collapsible } from 'bits-ui';
	import type { EvaCollapsibleProps } from './types.js';

	let {
		open = $bindable(false),
		title,
		jp,
		trigger,
		children,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaCollapsibleProps = $props();
</script>

<Collapsible.Root
	{...rest}
	bind:ref
	bind:open
	class={['eu-collapsible', className]}
	data-open={open ? '' : undefined}
>
	<div class="eu-coll-head">
		<div>
			{#if jp}<div class="eu-coll-jp" lang="ja" aria-hidden="true">{jp}</div>{/if}
			<div class="eu-coll-title">{title}</div>
		</div>
		<Collapsible.Trigger class="eu-btn" data-variant="secondary">
			{#if trigger}{@render trigger({ open })}{:else}{open ? 'CONCEAL' : 'REVEAL'}{/if}
		</Collapsible.Trigger>
	</div>
	<Collapsible.Content class="eu-coll-panel">
		{@render children?.()}
	</Collapsible.Content>
</Collapsible.Root>
