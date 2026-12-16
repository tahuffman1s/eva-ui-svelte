<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { getEva } from '../../core/theme.js';
	import type { EvaDialogProps } from './types.js';

	let {
		open = $bindable(false),
		onOpenChange,
		title,
		jp,
		description,
		variant = 'default',
		trigger,
		children,
		actions,
		class: className,
		...rest
	}: EvaDialogProps = $props();

	const eva = getEva();
	const close = () => {
		open = false;
		onOpenChange?.(false);
	};
</script>

<Dialog.Root bind:open {onOpenChange}>
	{#if trigger}
		<Dialog.Trigger>
			{#snippet child({ props })}
				{@render trigger({ props })}
			{/snippet}
		</Dialog.Trigger>
	{/if}
	<Dialog.Portal to={eva.shell}>
		<Dialog.Overlay class="eu-dialog-backdrop" />
		<Dialog.Content {...rest} class={['eu-dialog', className]} data-variant={variant}>
			{#if variant === 'emergency'}<div class="eu-dialog-hazard" aria-hidden="true"></div>{/if}
			<div class="eu-dialog-inner">
				{#if jp}<span class="eu-dialog-jp" lang="ja" aria-hidden="true">{jp}</span>{/if}
				<Dialog.Title class="eu-dialog-title">{title}</Dialog.Title>
				{#if description}
					<Dialog.Description class="eu-dialog-desc">{description}</Dialog.Description>
				{/if}
				{@render children?.()}
				{#if actions}<div class="eu-dialog-actions">{@render actions({ close })}</div>{/if}
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
