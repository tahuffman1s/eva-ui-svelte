<script lang="ts">
	import { EvaLineChart, LINE_MONTHS } from 'eva-ui-svelte/line-chart';
</script>

<EvaLineChart
	data={LINE_MONTHS}
	xKey="month"
	title="SYNC AND FIELD"
	series={[
		{ key: 'sync', label: 'SYNC', tone: 'amber' },
		{ key: 'field', label: 'FIELD', tone: 'mint' }
	]}
	dots
	legend
/>
