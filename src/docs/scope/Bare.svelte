<script lang="ts">
	import { EvaScope } from 'eva-ui-svelte/scope';
	import { syncPreset } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('contact');
</script>

<EvaScope
	{channels}
	scenario="drifting"
	caption={null}
	unit={null}
	showScale={false}
	showGrid={false}
	alarm={null}
/>
