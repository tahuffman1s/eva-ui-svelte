<script lang="ts">
	import { Switch } from 'bits-ui';
	import type { EvaSwitchProps } from './types.js';

	let {
		checked = $bindable(false),
		label,
		jp,
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaSwitchProps = $props();
</script>

{#snippet control()}
	<Switch.Root
		{...rest}
		bind:ref
		bind:checked
		class={['eu-switch', className]}
		data-checked={checked ? '' : undefined}
	>
		<Switch.Thumb class="eu-switch-thumb" />
	</Switch.Root>
{/snippet}

{#if label}
	<label class="eu-switch-row">
		<div>
			<div class="eu-check-label">{label}</div>
			{#if jp}<div class="eu-check-jp" lang="ja" aria-hidden="true">{jp}</div>{/if}
		</div>
		{@render control()}
	</label>
{:else}
	{@render control()}
{/if}
