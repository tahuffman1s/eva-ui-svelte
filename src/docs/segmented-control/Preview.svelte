<script lang="ts">
	import { EvaSegmentedControl } from 'eva-ui-svelte/segmented-control';

	let alertState = $state('critical');
	let order = $state('lock');
</script>

<span class="eu-field-label">ALERT CONDITION // 戦闘態勢</span>
<EvaSegmentedControl
	aria-label="Alert condition"
	bind:value={alertState}
	items={[
		{ value: 'standby', label: 'STANDBY', tone: 'mint' },
		{ value: 'contact', label: 'PATTERN BLUE' },
		{ value: 'critical', label: 'CRITICAL', tone: 'alert' },
		{ value: 'berserk', label: 'BERSERK 400%', tone: 'alert' }
	]}
/>
<span class="eu-field-label">TRIAD CONSENSUS ORDER // 三層決議</span>
<EvaSegmentedControl
	aria-label="Triad consensus order"
	bind:value={order}
	items={[
		{ value: 'lock', label: 'LOCK' },
		{ value: 'release', label: 'RELEASE' },
		{ value: 'purge', label: 'PURGE', tone: 'alert' }
	]}
/>
