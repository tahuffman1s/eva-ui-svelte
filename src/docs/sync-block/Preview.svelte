<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaSyncBlock, syncPreset, type SyncScenario } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('critical');
	let scenario = $state<SyncScenario>('locked');
	let spread = $state(1);
</script>

<div class="row">
	{#each ['locked', 'drifting', 'lost'] as const as s (s)}
		<EvaButton variant={scenario === s ? 'primary' : 'secondary'} onclick={() => (scenario = s)}>
			{s.toUpperCase()}
		</EvaButton>
	{/each}
	<EvaButton onclick={() => (spread = spread === 1 ? 2.5 : 1)}>SPREAD {spread}×</EvaButton>
</div>
<EvaSyncBlock {channels} {scenario} {spread} />

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
