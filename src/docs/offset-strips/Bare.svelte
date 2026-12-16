<script lang="ts">
	import { EvaOffsetStrips } from 'eva-ui-svelte/offset-strips';
	import { syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('contact');
</script>

<EvaOffsetStrips
	{channels}
	scenario="drifting"
	caption={null}
	unit={null}
	showTags={false}
	showValues={false}
	showTimeAxis={false}
/>
