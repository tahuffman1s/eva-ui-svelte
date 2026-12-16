<script lang="ts">
	import { EvaSlider } from 'eva-ui-svelte/slider';

	let field = $state(74);
	let coolant = $state(48);
</script>

<div class="eu-ctrl-row">
	<span class="eu-ctrl-lbl">A.T. FIELD</span>
	<EvaSlider aria-label="Counter A.T. Field output" bind:value={field} />
	<span class="eu-ctrl-val">{field}%</span>
</div>
<div class="eu-ctrl-row">
	<span class="eu-ctrl-lbl">COOLANT</span>
	<EvaSlider aria-label="Bio-core coolant pressure" bind:value={coolant} />
	<span class="eu-ctrl-val">{coolant}%</span>
</div>
