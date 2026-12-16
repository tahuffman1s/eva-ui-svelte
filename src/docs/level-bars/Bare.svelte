<script lang="ts">
	import { EvaLevelBars } from 'eva-ui-svelte/level-bars';
</script>

<EvaLevelBars
	aria-label="Free space"
	columns={[
		{ key: 'a', value: 86 },
		{ key: 'b', value: 64 },
		{ key: 'c', value: 40 },
		{ key: 'd', value: 92 }
	]}
/>
