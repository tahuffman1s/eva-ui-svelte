<script lang="ts">
	import { EvaAreaChart, areaDays } from 'eva-ui-svelte/area-chart';

	const rows = areaDays(90);
</script>

<EvaAreaChart
	data={rows}
	xKey="day"
	title="UNIT TELEMETRY"
	titleJp="面積図"
	description="Last 90 days"
	series={[
		{ key: 'external', label: 'EXTERNAL', tone: 'blue' },
		{ key: 'internal', label: 'INTERNAL', tone: 'amber' }
	]}
	axes
	legend
	ranges={[
		{ label: '90 D', points: 90 },
		{ label: '7 D', points: 7 }
	]}
/>
