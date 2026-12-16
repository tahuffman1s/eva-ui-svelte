<script lang="ts">
	import { EvaStatTile } from 'eva-ui-svelte/stat-tile';
</script>

<EvaStatTile
	label="QUEUE DEPTH"
	labelJp="待機"
	value="1,284"
	unit="jobs"
	caption="KESTREL-04 · INGEST"
/>
<EvaStatTile label="P99 LATENCY" value="482" unit="ms" caption="BUDGET 400 ms" tone="warn" />
<EvaStatTile label="ERROR RATE" value="2.4" unit="%" caption="LIMIT 1.0 %" tone="alert" />
<EvaStatTile label="UPTIME" value="99.98" unit="%" tone="ok" />
