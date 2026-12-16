<script lang="ts">
	import { EvaAreaChart, AREA_MONTHS } from 'eva-ui-svelte/area-chart';
</script>

<EvaAreaChart
	data={AREA_MONTHS}
	xKey="month"
	title="SYNC RATE"
	series={[{ key: 'sync', label: 'SYNC', tone: 'mint' }]}
	curve="step"
	axes
/>
