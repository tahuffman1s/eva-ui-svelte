<script lang="ts">
	import { EvaScope } from 'eva-ui-svelte/scope';
	import { syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('berserk');
</script>

<EvaScope {channels} scenario="lost" duration={3000} spread={2.5} />
