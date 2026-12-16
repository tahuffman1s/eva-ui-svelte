<script lang="ts">
	import { EvaBarChart, BAR_SHIFT } from 'eva-ui-svelte/bar-chart';
</script>

<EvaBarChart
	data={BAR_SHIFT}
	xKey="hour"
	title="OUTPUT BY HOUR"
	series={[{ key: 'core', label: 'CORE', tone: 'mint' }]}
	ranges={[
		{ label: '14 H', points: 14 },
		{ label: '7 H', points: 7 }
	]}
	tags={['SHIFT A', 'KESTREL-04']}
/>
