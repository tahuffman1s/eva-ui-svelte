<script lang="ts">
	import { EvaToggleGroup } from 'eva-ui-svelte/toggle-group';

	let channels = $state(['01', '02', '05']);
</script>

<EvaToggleGroup
	multiple
	aria-label="Active cortical nerve channels"
	bind:value={channels}
	items={[
		{ value: '01', label: '01 AMYGDALA' },
		{ value: '02', label: '02 HIPPOCAMPUS' },
		{ value: '03', label: '03 PARIETAL' },
		{ value: '04', label: '04 MOTOR' },
		{ value: '05', label: '05 A10 SYNAPSE' }
	]}
/>
<p>ACTIVE CHANNELS: {channels.length ? [...channels].sort().join(' · ') : 'NONE'}</p>
