<script lang="ts">
	import { EvaProgress } from 'eva-ui-svelte/progress';
</script>

<EvaProgress label="UPLOAD KESTREL-04" value={62} showValue box />
<EvaProgress
	label="CORE MIGRATION"
	value={3}
	max={8}
	tone="amber"
	showValue
	formatValue={(v, { max }) => `${v} / ${max}`}
/>
<EvaProgress label="HANDSHAKE" indeterminate tone="red" />
