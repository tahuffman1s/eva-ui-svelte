<script lang="ts">
	import { Popover } from 'bits-ui';
	import { getEva } from '../../core/theme.js';
	import type { EvaPopoverProps } from './types.js';

	let {
		open = $bindable(false),
		onOpenChange,
		title,
		jp,
		description,
		trigger,
		children,
		sideOffset = 8,
		class: className,
		...rest
	}: EvaPopoverProps = $props();

	const eva = getEva();
</script>

<Popover.Root bind:open {onOpenChange}>
	<Popover.Trigger>
		{#snippet child({ props })}
			{@render trigger({ props })}
		{/snippet}
	</Popover.Trigger>
	<Popover.Portal to={eva.shell}>
		<Popover.Content {...rest} {sideOffset} class={['eu-popover', className]}>
			{#if jp}<div class="eu-pop-jp" lang="ja" aria-hidden="true">{jp}</div>{/if}
			{#if title}<h3 class="eu-pop-title">{title}</h3>{/if}
			{#if description}<p class="eu-pop-desc">{description}</p>{/if}
			{@render children?.()}
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>
