<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaSystemMap, systemMapFleet, useSystemMapCascade } from 'eva-ui-svelte/system-map';

	const cascade = useSystemMapCascade(systemMapFleet(), { origin: 'relay-north' });
</script>

<div class="eu-wrap-row">
	<EvaButton variant="emergency" disabled={cascade.running} onclick={cascade.start}>
		START CASCADE
	</EvaButton>
	<EvaButton variant="nominal" onclick={cascade.reset}>RESET</EvaButton>
</div>
<EvaSystemMap {...cascade.data} />
