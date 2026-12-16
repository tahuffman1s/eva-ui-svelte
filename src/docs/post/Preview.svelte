<script lang="ts">
	import { EvaShell } from 'eva-ui-svelte';
	import { EvaPostLayer } from 'eva-ui-svelte/post';
	import { EvaWaveform } from 'eva-ui-svelte/waveform';
</script>

<EvaShell theme="modern" inline>
	<EvaPostLayer />
	<EvaWaveform title="KESTREL-04" subtitle="Press P to compare" legend />
</EvaShell>
