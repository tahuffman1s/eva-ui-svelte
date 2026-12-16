<script lang="ts">
	import { Checkbox } from 'bits-ui';
	import type { EvaCheckboxProps } from './types.js';

	let {
		label,
		jp,
		checked = $bindable(false),
		ref = $bindable(null),
		class: className,
		...rest
	}: EvaCheckboxProps = $props();
</script>

<label class="eu-check-row">
	<Checkbox.Root
		{...rest}
		bind:ref
		bind:checked
		class={['eu-check-box', className]}
		data-checked={checked ? '' : undefined}
	>
		{#if checked}<span class="eu-check-ind" aria-hidden="true">■</span>{/if}
	</Checkbox.Root>
	<span class="eu-check-label">{label}</span>
	<span class="eu-check-jp" lang="ja" aria-hidden="true">{jp}</span>
</label>
