<script lang="ts">
	import { EvaLevelBars } from 'eva-ui-svelte/level-bars';
</script>

<EvaLevelBars
	threshold={50}
	thresholdLine={false}
	columns={[
		{ key: 'n', label: 'NORTH', value: 82 },
		{ key: 'e', label: 'EAST', value: 30 },
		{ key: 's', label: 'SOUTH', value: 66, tone: 'amber' },
		{ key: 'w', label: 'WEST', value: 58, tone: 'grey' }
	]}
/>
