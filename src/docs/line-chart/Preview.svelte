<script lang="ts">
	import { EvaLineChart, lineTrace } from 'eva-ui-svelte/line-chart';

	const rows = lineTrace(64);
</script>

<EvaLineChart
	data={rows}
	xKey="t"
	title="LINK TRACE"
	titleJp="線図"
	series={[{ key: 'link', label: 'LINK A', tone: 'amber' }]}
	curve="linear"
	max={12}
	ticks={12}
	limit={10.5}
	alarm={['NEAR LIMIT', 'DANGER']}
/>
