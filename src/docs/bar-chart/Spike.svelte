<script lang="ts">
	import { EvaBarChart, BAR_SHIFT } from 'eva-ui-svelte/bar-chart';
	import { EvaButton } from 'eva-ui-svelte/button';

	let spike = $state(false);
</script>

<EvaBarChart
	data={BAR_SHIFT}
	xKey="hour"
	title="SURGE"
	series={[{ key: 'core', label: 'CORE', tone: 'mint' }]}
	alert={100}
	{spike}
/>
<EvaButton onclick={() => (spike = !spike)}>{spike ? 'RESET' : 'SPIKE'}</EvaButton>
