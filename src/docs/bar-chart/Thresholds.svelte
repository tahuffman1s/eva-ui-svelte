<script lang="ts">
	import { EvaBarChart, BAR_SHIFT } from 'eva-ui-svelte/bar-chart';
</script>

<EvaBarChart
	data={BAR_SHIFT}
	xKey="hour"
	title="OUTPUT BY HOUR"
	series={[
		{ key: 'core', label: 'CORE', tone: 'mint' },
		{ key: 'aux', label: 'AUX', tone: 'blue' }
	]}
	warn={110}
	alert={140}
	axes
	legend
/>
