<script lang="ts">
	import type { EvaAlertProps } from './types.js';

	let {
		variant = 'warning',
		role,
		jp,
		title,
		children,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaAlertProps = $props();
</script>

<div
	{...rest}
	bind:this={ref}
	class={['eu-alert', className]}
	data-variant={variant}
	role={role ?? (variant === 'nominal' ? 'status' : 'alert')}
>
	<div
		class={variant === 'emergency' ? 'eu-alert-hazard' : 'eu-alert-rail'}
		aria-hidden="true"
	></div>
	<div class="eu-alert-body">
		<div class="eu-alert-head">
			{#if jp}<span class="eu-alert-jp" lang="ja" aria-hidden="true">{jp}</span>{/if}
			<span class="eu-alert-title">{title}</span>
		</div>
		{#if children}<p class="eu-alert-desc">{@render children()}</p>{/if}
	</div>
</div>
