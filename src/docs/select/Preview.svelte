<script lang="ts">
	import { EvaSelect } from 'eva-ui-svelte/select';

	const items = [
		{ value: 'kestrel-04', label: 'UNIT KESTREL-04 · ACTIVE', jp: '四号' },
		{ value: 'kestrel-02', label: 'UNIT KESTREL-02 · STANDBY', jp: '二号' },
		{ value: 'kestrel-00', label: 'UNIT KESTREL-00 · REPAIR', jp: '零号', disabled: true }
	];
	let unit = $state('kestrel-04');
</script>

<div style="width: 100%; max-width: 340px">
	<EvaSelect {items} bind:value={unit} aria-label="Assigned unit" />
</div>
