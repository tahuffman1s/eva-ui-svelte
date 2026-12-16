<script lang="ts">
	import { EvaPhasePlot } from 'eva-ui-svelte/phase-plot';
	import { syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('contact');
</script>

<EvaPhasePlot
	{channels}
	scenario="drifting"
	caption={null}
	unit={null}
	showLabels={false}
	showScale={false}
/>
