<script lang="ts">
	import { EvaHexField } from 'eva-ui-svelte/hex-field';
</script>

<EvaHexField
	mode="spread"
	spreadDuration={6}
	spreadCurve="exponential"
	spreadLoop
	title={null}
	bands="bottom"
	tags={[{ code: 'ZONE A-17', label: 'EDGE CACHE' }]}
	alarm={{ line: 'AFFECTED AREA', word: 'ALERT' }}
/>
