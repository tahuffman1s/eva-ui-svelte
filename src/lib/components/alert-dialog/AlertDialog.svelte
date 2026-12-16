<script lang="ts">
	import { AlertDialog } from 'bits-ui';
	import { getEva } from '../../core/theme.js';
	import type { EvaAlertDialogProps } from './types.js';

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
	}: EvaAlertDialogProps = $props();

	const eva = getEva();
	const close = () => {
		open = false;
		onOpenChange?.(false);
	};
</script>

<AlertDialog.Root bind:open {onOpenChange}>
	{#if trigger}
		<AlertDialog.Trigger>
			{#snippet child({ props })}
				{@render trigger({ props })}
			{/snippet}
		</AlertDialog.Trigger>
	{/if}
	<AlertDialog.Portal to={eva.shell}>
		<AlertDialog.Overlay class="eu-dialog-backdrop" />
		<AlertDialog.Content {...rest} class={['eu-dialog', className]} data-variant={variant}>
			{#if variant === 'emergency'}<div class="eu-dialog-hazard" aria-hidden="true"></div>{/if}
			<div class="eu-dialog-inner">
				{#if jp}<span class="eu-dialog-jp" lang="ja" aria-hidden="true">{jp}</span>{/if}
				<AlertDialog.Title class="eu-dialog-title">{title}</AlertDialog.Title>
				{#if description}
					<AlertDialog.Description class="eu-dialog-desc">{description}</AlertDialog.Description>
				{/if}
				{@render children?.()}
				{#if actions}<div class="eu-dialog-actions">{@render actions({ close })}</div>{/if}
			</div>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>
