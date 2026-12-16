<script lang="ts">
	import { EvaCheckboxGroup } from 'eva-ui-svelte/checkbox';

	let checked = $state(['lcl', 'a10']);
</script>

<EvaCheckboxGroup
	aria-label="Launch sequence pre-flight checks"
	bind:value={checked}
	items={[
		{ value: 'lcl', label: 'LCL Pressurization (99.998%)', jp: 'LCL注水' },
		{ value: 'a10', label: 'A10 Nerve Synapse Bridge', jp: '神経接続' },
		{ value: 'umbilical', label: 'External Umbilical Cable Lock', jp: '外部電源' },
		{ value: 'bolts', label: 'Release Shoulder Restraint Bolts', jp: '拘束具' }
	]}
/>
<p>VERIFIED STAGES: {checked.length} / 4</p>
