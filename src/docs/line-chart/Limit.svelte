<script lang="ts">
	import { EvaLineChart, lineTrace } from 'eva-ui-svelte/line-chart';
</script>

<EvaLineChart
	data={lineTrace(64)}
	xKey="t"
	series={[{ key: 'link', label: 'LINK A', tone: 'amber' }]}
	curve="linear"
	max={12}
	limit={10.5}
/>
