<script lang="ts">
	import { EvaWaveform } from 'eva-ui-svelte/waveform';
</script>

<EvaWaveform
	title="Reference carrier"
	reference
	ticks={{ min: 0, max: 100, step: 25, format: (n) => `${n}%` }}
	legend
	colors={{
		reference: ['var(--eu-accent)', 'var(--eu-ink)'],
		carrier: 'var(--eu-border-soft)'
	}}
/>
