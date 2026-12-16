<script lang="ts">
	import { EvaPhasePlot } from 'eva-ui-svelte/phase-plot';
	import { EvaStatTile } from 'eva-ui-svelte/stat-tile';
	import { EvaStatusPlate } from 'eva-ui-svelte/status-plate';
	import { createSyncModel, syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('critical');
	const model = createSyncModel(
		() => channels,
		() => ({ scenario: 'drifting' })
	);
</script>

<EvaStatusPlate
	tone={model.reading.state === 'out' ? 'alert' : model.reading.state === 'drift' ? 'warn' : 'ok'}
	label={model.reading.worst.label}
/>
<EvaStatTile label="WORST" value={model.reading.worst.offset.toFixed(1)} unit="°" />
<EvaPhasePlot {model} />
