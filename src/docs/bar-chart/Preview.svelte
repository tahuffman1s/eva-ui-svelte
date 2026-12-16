<script lang="ts">
	import { EvaBarChart, BAR_SHIFT } from 'eva-ui-svelte/bar-chart';
</script>

<EvaBarChart
	data={BAR_SHIFT}
	xKey="hour"
	series={[{ key: 'core', label: 'CORE', tone: 'mint' }]}
	highlight={[3, 10]}
	title="ENERGY OUTPUT"
	titleJp="棒図"
	status={[{ label: 'RADIATION', value: 'NEGATIVE' }]}
	tags={['SHIFT A', 'KESTREL-04']}
/>
