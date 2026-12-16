<script lang="ts">
	import { EvaSyncBlock, syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('contact');
</script>

<EvaSyncBlock
	{channels}
	scenario="drifting"
	title={null}
	titleJp={null}
	meta={null}
	showReadouts={false}
	showPlot={false}
	showScope={false}
/>
