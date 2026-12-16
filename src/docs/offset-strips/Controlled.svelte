<script lang="ts">
	import { EvaOffsetStrips } from 'eva-ui-svelte/offset-strips';

	const channels = [
		{ id: 'r1', label: 'REPLICA 1' },
		{ id: 'r2', label: 'REPLICA 2' },
		{ id: 'r3', label: 'REPLICA 3' }
	];
</script>

<EvaOffsetStrips
	{channels}
	offsets={{ r1: 4, r2: 18, r3: 41 }}
	tags={{
		lock: { label: 'CURRENT' },
		drift: { label: 'LAGGING' },
		out: { label: 'STALE', jp: '失効' }
	}}
/>
