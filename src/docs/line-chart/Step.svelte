<script lang="ts">
	import { EvaLineChart, LINE_MONTHS } from 'eva-ui-svelte/line-chart';
</script>

<EvaLineChart
	data={LINE_MONTHS}
	xKey="month"
	title="SYNC"
	series={[{ key: 'sync', label: 'SYNC', tone: 'amber' }]}
	curve="step"
	status={[{ label: 'LINK', value: 'STABLE', tone: 'mint' }]}
/>
