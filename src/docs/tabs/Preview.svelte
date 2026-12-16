<script lang="ts">
	import { EvaTabs } from 'eva-ui-svelte/tabs';

	const copy: Record<string, string> = {
		anatomy:
			'UNIT KESTREL-04: Port shoulder pylon integrity 34%. Sternal bio-core temperature 139.6°C. Hard-cut transition with zero crossfade.',
		harmonics: 'Harmonics trim holds within ±12.',
		core: 'Core hex lattice stable.',
		triad: 'Triad consensus: lock.'
	};
</script>

<EvaTabs
	label="Monitor feed tabs"
	items={[
		{ value: 'anatomy', label: '01 ANATOMY' },
		{ value: 'harmonics', label: '02 HARMONICS' },
		{ value: 'core', label: '03 CORE HEX' },
		{ value: 'triad', label: '04 TRIAD' }
	]}
>
	{#snippet panel({ item })}
		{copy[item.value]}
	{/snippet}
</EvaTabs>
