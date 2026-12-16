<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { createEmergency, EvaEmergency } from 'eva-ui-svelte/emergency';

	const alarm = createEmergency();
</script>

<EvaButton onclick={() => alarm.raise({ message: 'Cage pressure lost.' })}>RAISE</EvaButton>
<EvaEmergency {...alarm.props} />
