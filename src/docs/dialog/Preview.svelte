<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaDialog } from 'eva-ui-svelte/dialog';
</script>

<EvaDialog title="PLUG CONFIGURATION" jp="設定" description="Settings apply to KESTREL-04 only.">
	{#snippet trigger({ props })}
		<EvaButton {...props} variant="primary">OPEN PLUG CONFIG</EvaButton>
	{/snippet}
	{#snippet actions({ close })}
		<EvaButton onclick={close}>CANCEL</EvaButton>
		<EvaButton variant="primary" onclick={close}>APPLY</EvaButton>
	{/snippet}
</EvaDialog>
