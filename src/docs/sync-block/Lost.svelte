<script lang="ts">
	import { EvaSyncBlock, syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('berserk');
</script>

<EvaSyncBlock {channels} scenario="lost" duration={3000} />
