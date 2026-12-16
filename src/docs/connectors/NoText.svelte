<script lang="ts">
	import { connectorsPreset, EvaConnectors } from 'eva-ui-svelte/connectors';
</script>

<EvaConnectors
	value={connectorsPreset('contact')}
	traces={false}
	borderLine={false}
	absoluteLines={false}
	labels="none"
	interactive={false}
/>
