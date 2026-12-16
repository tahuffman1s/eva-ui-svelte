<script lang="ts">
	import { EvaTopoMap } from 'eva-ui-svelte/topo-map';
</script>

<EvaTopoMap
	surface={{
		type: 'custom',
		seed: 7,
		radiusKm: 12,
		range: [0, 1800],
		roughness: 0.54,
		features: [
			{ kind: 'caldera', x: 0, z: 0, height: 1120, radius: 0.48 },
			{ kind: 'ridge', x: -0.35, z: -0.5, height: 1280, radius: 0.4, angle: 34 },
			{ kind: 'peak', x: 0.55, z: 0.35, height: 1350, radius: 0.35 }
		]
	}}
	defaultView="stack"
	layers={[
		{ id: 'thermal', kind: 'heatmap', label: 'L2 · THERMAL FIELD', tone: 'amber' },
		{ id: 'grid', kind: 'grid', label: 'L3 · SECTOR INDEX', tilt: 18 }
	]}
	header={{
		title: 'LAYER STACK',
		subtitle: 'PROCEDURAL TERRAIN · 12KM RADIUS',
		badge: '3 LAYERS',
		badgeTone: 'amber'
	}}
	ariaLabel="Terrain with a heatmap and grid above it"
	height={460}
/>
