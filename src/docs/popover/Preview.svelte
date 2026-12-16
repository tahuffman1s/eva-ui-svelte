<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaPopover } from 'eva-ui-svelte/popover';
</script>

<EvaPopover
	jp="胸部"
	title="K4-05 · STERNAL BIO-CORE"
	description="Core temperature 139.6°C. Integrity 41%."
>
	{#snippet trigger({ props })}
		<EvaButton {...props}>INSPECT SECTOR K4-05 ▾</EvaButton>
	{/snippet}
</EvaPopover>
