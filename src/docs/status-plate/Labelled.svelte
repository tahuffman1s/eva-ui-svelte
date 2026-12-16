<script lang="ts">
	import { EvaStatusPlate } from 'eva-ui-svelte/status-plate';
</script>

<EvaStatusPlate tone="warn" label="REPLICA BEHIND" labelJp="遅延" />
<EvaStatusPlate tone="ok" live={false} label="IN STEP" />
