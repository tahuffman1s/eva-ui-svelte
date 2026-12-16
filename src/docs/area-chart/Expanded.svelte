<script lang="ts">
	import { EvaAreaChart, AREA_MONTHS } from 'eva-ui-svelte/area-chart';
</script>

<EvaAreaChart
	data={AREA_MONTHS}
	xKey="month"
	title="SHARE OF TOTAL"
	series={[
		{ key: 'sync', label: 'SYNC', tone: 'amber' },
		{ key: 'field', label: 'FIELD', tone: 'blue' },
		{ key: 'load', label: 'LOAD', tone: 'red' }
	]}
	expanded
	axes
	legend
/>
