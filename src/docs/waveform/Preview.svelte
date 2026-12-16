<script lang="ts">
	import { EvaSlider } from 'eva-ui-svelte/slider';
	import { EvaWaveform } from 'eva-ui-svelte/waveform';

	let phase = $state(14);
</script>

<div style="height: 210px">
	<EvaWaveform {phase} />
</div>
<EvaSlider aria-label="Phase" min={-50} max={50} bind:value={phase} />
