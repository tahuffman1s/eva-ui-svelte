<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import {
		EVA_FLOW_SAMPLE,
		EVA_FLOW_SAMPLE_FIT,
		EvaFlow,
		useEvaFlowIntrusion,
		type EvaFlowInstance
	} from 'eva-ui-svelte/flow';

	const intrusion = useEvaFlowIntrusion(EVA_FLOW_SAMPLE, {
		origin: 'kr', // the stack that falls first
		protect: ['main'], // the main stack holds
		seed: 4
	});
	let flow = $state.raw<EvaFlowInstance>();
</script>

<div class="eu-wrap-row">
	<EvaButton variant="emergency" onclick={intrusion.start}>INTRUDE</EvaButton>
	<EvaButton variant="nominal" disabled={intrusion.step === 0} onclick={intrusion.purge}>
		PURGE
	</EvaButton>
	<EvaButton onclick={() => flow?.fitView(EVA_FLOW_SAMPLE_FIT)}>FIT</EvaButton>
</div>
<EvaFlow
	graph={EVA_FLOW_SAMPLE}
	breached={intrusion.breached}
	fitViewOptions={EVA_FLOW_SAMPLE_FIT}
	height={600}
	oninit={(instance) => (flow = instance)}
/>
