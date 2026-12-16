<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaScope } from 'eva-ui-svelte/scope';
	import { syncPreset, type SyncScenario } from 'eva-ui-svelte/sync-block';

	const { channels } = syncPreset('critical');
	let scenario = $state<SyncScenario>('drifting');
</script>

<div class="row">
	{#each ['locked', 'drifting', 'lost'] as const as s (s)}
		<EvaButton variant={scenario === s ? 'primary' : 'secondary'} onclick={() => (scenario = s)}>
			{s.toUpperCase()}
		</EvaButton>
	{/each}
</div>
<EvaScope {channels} {scenario} threshold={30} />

<style>
	.row {
		display: flex;
		gap: 8px;
	}
</style>
