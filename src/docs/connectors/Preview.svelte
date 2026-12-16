<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { CONNECTORS_TOTAL, connectorsPreset, EvaConnectors } from 'eva-ui-svelte/connectors';

	let seated = $state.raw(connectorsPreset('critical'));
	let sweep = $state(0);
</script>

<EvaConnectors bind:value={seated} sweepKey={sweep} />
<div style="display: flex; align-items: center; gap: 16px">
	<EvaButton onclick={() => sweep++}>REPLAY SWEEP</EvaButton>
	<span>SEATED {seated.length}/{CONNECTORS_TOTAL}</span>
</div>
