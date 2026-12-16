<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaTooltip } from 'eva-ui-svelte/tooltip';
</script>

<EvaTooltip>
	{#snippet trigger({ props })}
		<EvaButton {...props}>A10 NERVE</EvaButton>
	{/snippet}
	Mesolimbic neural pathway linking pilot psyche to biomechanical core.
</EvaTooltip>
<EvaTooltip>
	{#snippet trigger({ props })}
		<EvaButton {...props} variant="nominal">A.T. FIELD</EvaButton>
	{/snippet}
	Absolute Terror Field: an octagonal phase barrier.
</EvaTooltip>
