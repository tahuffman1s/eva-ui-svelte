<script lang="ts">
	import { EvaHexField } from 'eva-ui-svelte/hex-field';
</script>

<EvaHexField
	mode="breach"
	intensity={86}
	eyebrow="KESTREL-04"
	title="SHIELD BREACHED"
	subtitle="ISOLATE THE ZONE"
>
	{#snippet nameplate()}<b lang="ja" aria-hidden="true">防壁</b>{/snippet}
</EvaHexField>
