<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaTopoMap, type EvaTopoSpike } from 'eva-ui-svelte/topo-map';

	const spike: EvaTopoSpike = { x: 0.28, z: -0.24, amplitude: 1.25 };
	let active = $state(true);

	// 24 by 24 readings in milliseconds
	const latency = Array.from({ length: 24 }, (_, row) =>
		Array.from({ length: 24 }, (_, col) => {
			const x = (col / 23) * 2 - 1;
			const z = (row / 23) * 2 - 1;
			const east = 330 * Math.exp(-((x - 0.28) ** 2 + (z + 0.24) ** 2) * 6);
			const west = 170 * Math.exp(-((x + 0.42) ** 2 + (z - 0.32) ** 2) * 8);
			return 30 + east + west + 10 * Math.sin(x * 5) * Math.cos(z * 4);
		})
	);
</script>

<EvaTopoMap
	surface={{ type: 'custom', data: latency, range: [0, 420] }}
	unit="MS"
	step={20}
	spikes={active ? [spike] : []}
	markers={[
		{ id: 'us', label: 'US-EAST-1', x: 0.28, z: -0.24, tone: 'red' },
		{ id: 'eu', label: 'EU-WEST-1', x: -0.42, z: 0.32, tone: 'amber' }
	]}
	header={{
		title: 'CLUSTER LATENCY',
		subtitle: '24×24 MATRIX · 20MS STEP',
		badge: active ? 'P99 SPIKE' : undefined
	}}
	ariaLabel="Cluster latency"
	height={420}
/>
<EvaButton variant="secondary" aria-pressed={active} onclick={() => (active = !active)}>
	SPIKE
</EvaButton>
