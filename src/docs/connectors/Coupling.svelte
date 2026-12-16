<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { connectorsPreset, EvaConnectors } from 'eva-ui-svelte/connectors';

	let seated = $state.raw(connectorsPreset('critical'));
</script>

<EvaConnectors variant="coupling" bind:value={seated} />
<div style="display: flex; gap: 16px">
	<EvaButton onclick={() => (seated = connectorsPreset('standby'))}>SEAT ALL</EvaButton>
	<EvaButton onclick={() => (seated = [])}>SEVER ALL</EvaButton>
</div>
