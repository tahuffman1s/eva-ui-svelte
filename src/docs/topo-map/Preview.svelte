<script lang="ts">
	import { EvaTopoMap } from 'eva-ui-svelte/topo-map';
</script>

<EvaTopoMap
	surface={{ type: 'geo', lat: 27.9881, lng: 86.925, radiusKm: 14 }}
	contourLevels={24}
	markers={[
		{
			id: 'everest',
			label: 'MT. EVEREST',
			lat: 27.9881,
			lng: 86.925,
			altitude: 180,
			tone: 'mint',
			shape: 'octahedron'
		},
		{ id: 'lhotse', label: 'LHOTSE', lat: 27.9617, lng: 86.9333, tone: 'amber' },
		{ id: 'base', label: 'BASE CAMP', lat: 28.0026, lng: 86.8528, altitude: 120, tone: 'blue' }
	]}
	header={{ title: 'HIMALAYAS · KHUMBU', jp: '地形図', subtitle: '27.99°N 86.93°E · 14KM RADIUS' }}
	ariaLabel="Elevation around Mount Everest"
	height={480}
/>
