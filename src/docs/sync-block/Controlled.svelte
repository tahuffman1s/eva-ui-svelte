<script lang="ts">
	import { EvaSyncBlock } from 'eva-ui-svelte/sync-block';

	// 360 degrees is one four-second checkpoint cycle, so 0.25 Hz.
	const channels = [
		{ id: 'r1', label: 'REPLICA 1' },
		{ id: 'r2', label: 'REPLICA 2' },
		{ id: 'r3', label: 'REPLICA 3' },
		{ id: 'r4', label: 'REPLICA 4' }
	];
</script>

<EvaSyncBlock
	{channels}
	offsets={{ r1: 4, r2: -12, r3: 41, r4: 9 }}
	frequency={0.25}
	title="REPLICATION"
	titleJp="複製"
	source="PRIMARY K4-DB · 4 REPLICAS"
/>
