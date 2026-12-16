<script lang="ts">
	import { EvaMeter } from 'eva-ui-svelte/meter';
</script>

<EvaMeter
	value={412}
	max={512}
	label="DISK"
	showValue
	ticks
	tone="amber"
	formatValue={(v, { max }) => `${v} / ${max} GB`}
/>
