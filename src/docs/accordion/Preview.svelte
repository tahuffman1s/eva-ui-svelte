<script lang="ts">
	import { EvaAccordion } from 'eva-ui-svelte/accordion';

	let value = $state(['at-field']);
</script>

<EvaAccordion
	bind:value
	items={[
		{
			value: 'at-field',
			title: 'A.T. Field Neutralization',
			jp: '絶対恐怖領域',
			content:
				'Deploy opposing phase barrier to erode hostile Pattern Blue field. Maintain harmonics within ±12 trim to prevent phase backlash.'
		},
		{
			value: 'plug-depth',
			title: 'Entry Plug Depth & LCL Purity',
			jp: 'プラグ深度',
			content: 'Plug depth holds at −14.6. LCL oxygenation nominal.'
		},
		{
			value: 'internal',
			title: 'Internal Reserve Countdown',
			jp: '活動限界',
			content: 'Internal battery reserve: 05:00 at standard output.'
		}
	]}
/>
