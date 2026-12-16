<script lang="ts">
	import { EvaHexField } from 'eva-ui-svelte/hex-field';

	const affected = 48;
	const total = 120;
</script>

<EvaHexField mode="spread" spreadProgress={affected / total} title="40% OF HOSTS" />
