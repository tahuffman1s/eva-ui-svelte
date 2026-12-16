<script lang="ts">
	import { EvaBadge } from 'eva-ui-svelte/badge';
	import { EvaTable } from 'eva-ui-svelte/table';
</script>

<EvaTable>
	<thead>
		<tr><th>CODE</th><th>SECTOR</th><th>TEMP</th><th>INT</th><th>STATUS</th></tr>
	</thead>
	<tbody>
		<tr>
			<td class="eu-td-mono">K4-01</td>
			<td>CRANIAL / A10 LINK</td>
			<td class="eu-td-mono">46.2°C</td>
			<td class="eu-td-mono">86%</td>
			<td><EvaBadge variant="mint">NOMINAL</EvaBadge></td>
		</tr>
		<tr>
			<td class="eu-td-mono">K4-03</td>
			<td>PORT RESTRAINT PYLON</td>
			<td class="eu-td-mono">118.4°C</td>
			<td class="eu-td-mono">34%</td>
			<td><EvaBadge variant="emergency">CRITICAL</EvaBadge></td>
		</tr>
		<tr>
			<td class="eu-td-mono">K4-06</td>
			<td>THORACIC LCL DUCT</td>
			<td class="eu-td-mono">74.1°C</td>
			<td class="eu-td-mono">68%</td>
			<td><EvaBadge variant="amber">ALERT</EvaBadge></td>
		</tr>
	</tbody>
</EvaTable>
