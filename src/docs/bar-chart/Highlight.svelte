<script lang="ts">
	import { EvaBarChart, BAR_SHIFT } from 'eva-ui-svelte/bar-chart';
</script>

<EvaBarChart
	data={BAR_SHIFT}
	xKey="hour"
	series={[{ key: 'core', label: 'CORE', tone: 'mint' }]}
	highlight={[3, 10]}
	status={[{ label: 'RADIATION', value: 'NEGATIVE' }]}
/>
