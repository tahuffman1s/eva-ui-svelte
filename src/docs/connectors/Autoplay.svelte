<script lang="ts">
	import { connectorsPreset, EvaConnectors, useConnectorsAutoplay } from 'eva-ui-svelte/connectors';

	const target = connectorsPreset('standby');
	const live = useConnectorsAutoplay(() => target);
</script>

<EvaConnectors variant="coupling" value={live.current} interactive={false} />
