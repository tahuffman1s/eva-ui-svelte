<script lang="ts">
	import { EvaLevelBars } from 'eva-ui-svelte/level-bars';
</script>

<EvaLevelBars
	label="KESTREL-04 // FREE SPACE"
	threshold={55}
	thresholdLabel="MIN 55%"
	box
	columns={[
		{ key: '1', label: 'DISK 1', value: 86 },
		{ key: '2', label: 'DISK 2', value: 72 },
		{ key: '3', label: 'DISK 3', value: 34 },
		{ key: '4', label: 'DISK 4', value: 91 },
		{ key: '5', label: 'DISK 5', value: 48 }
	]}
/>
