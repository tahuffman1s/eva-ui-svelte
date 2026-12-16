<script lang="ts">
	import { EvaRadioGroup } from 'eva-ui-svelte/radio';

	let mode = $state('internal-std');
</script>

<EvaRadioGroup
	aria-label="Main energy supply mode"
	bind:value={mode}
	items={[
		{ value: 'external', label: 'External Umbilical Cable · Unlimited', jp: '外部電源' },
		{ value: 'internal-std', label: 'Internal Battery · 05:00 Standard Output', jp: '内部通常' },
		{
			value: 'internal-max',
			label: 'Internal Battery · 01:00 Maximum Combat Draw',
			jp: '内部最大'
		}
	]}
/>
