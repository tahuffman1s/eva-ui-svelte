<script lang="ts">
	import { EvaTopoMap } from 'eva-ui-svelte/topo-map';
</script>

<EvaTopoMap
	surface="flat"
	elevationRange={[0, 40]}
	markers={[
		{
			id: 'ne',
			label: 'SECTOR NE',
			x: 0.44,
			z: -0.34,
			altitude: 12,
			tone: 'red',
			shape: 'diamond'
		},
		{ id: 'west', label: 'GATE WEST', x: -0.52, z: -0.44, altitude: 6, tone: 'mint' }
	]}
	header={false}
	ariaLabel="Sector plan"
	height={380}
/>
