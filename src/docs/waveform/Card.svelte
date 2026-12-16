<script lang="ts">
	import { EvaWaveform } from 'eva-ui-svelte/waveform';
</script>

<EvaWaveform
	phase={31}
	title="KESTREL-04"
	subtitle="Phase alignment · out of tolerance"
	readout={{ label: 'OFFSET', unit: '°' }}
	legend
/>
