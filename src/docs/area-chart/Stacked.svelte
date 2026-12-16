<script lang="ts">
	import { EvaAreaChart, AREA_MONTHS } from 'eva-ui-svelte/area-chart';
</script>

<EvaAreaChart
	data={AREA_MONTHS}
	xKey="month"
	title="OUTPUT"
	series={[
		{ key: 'sync', label: 'SYNC', tone: 'amber' },
		{ key: 'field', label: 'FIELD', tone: 'blue' }
	]}
	stacked
	axes
	legend
/>
