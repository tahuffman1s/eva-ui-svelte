<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaSegmentedControl } from 'eva-ui-svelte/segmented-control';
	import {
		EvaSystemMap,
		systemMapFleet,
		systemMapKubernetes,
		systemMapTriad,
		type EvaSystemMapData
	} from 'eva-ui-svelte/system-map';

	type Preset = { draw: (failed: string[]) => EvaSystemMapData; target: string };
	const presets: Record<string, Preset> = {
		TRIAD: { draw: (failed) => systemMapTriad('contact', failed), target: 'medulla' },
		CLUSTER: { draw: systemMapKubernetes, target: 'node-c' },
		FLEET: { draw: systemMapFleet, target: 'relay-east' }
	};

	let preset = $state('TRIAD');
	let failed = $state<string[]>([]);
	let selected = $state<string | null>(null);

	// the button acts on the selected node, or on a default one
	const target = $derived(selected ?? presets[preset].target);
	const down = $derived(failed.includes(target));
</script>

<div class="eu-wrap-row">
	<EvaSegmentedControl
		aria-label="System"
		bind:value={preset}
		onValueChange={() => {
			failed = [];
			selected = null;
		}}
		items={Object.keys(presets).map((value) => ({ value, label: value }))}
	/>
	<EvaButton
		variant={down ? 'nominal' : 'emergency'}
		onclick={() => (failed = down ? failed.filter((id) => id !== target) : [...failed, target])}
	>
		{down ? 'RESTORE' : 'FAIL'}
		{target.toUpperCase()}
	</EvaButton>
</div>
<EvaSystemMap {...presets[preset].draw(failed)} bind:selected />
