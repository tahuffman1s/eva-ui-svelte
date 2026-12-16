<script lang="ts">
	import { EvaAlertDialog } from 'eva-ui-svelte/alert-dialog';
	import { EvaButton } from 'eva-ui-svelte/button';
</script>

<EvaAlertDialog
	variant="emergency"
	title="SEVER UMBILICAL CABLE?"
	jp="緊急確認"
	description="Drops the unit to the 05:00 internal battery reserve."
>
	{#snippet trigger({ props })}
		<EvaButton {...props} variant="emergency">SEVER UMBILICAL CABLE</EvaButton>
	{/snippet}
	{#snippet actions({ close })}
		<EvaButton onclick={close}>ABORT</EvaButton>
		<EvaButton variant="emergency" onclick={close}>CONFIRM</EvaButton>
	{/snippet}
</EvaAlertDialog>
