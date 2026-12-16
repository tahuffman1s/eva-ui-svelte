<script lang="ts">
	import { EvaMeter } from 'eva-ui-svelte/meter';
</script>

<EvaMeter
	value={91}
	low={60}
	high={85}
	optimum={20}
	label="KESTREL-04 // CPU LOAD"
	showValue
	ticks={20}
	size="lg"
	box
/>
