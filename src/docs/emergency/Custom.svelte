<script lang="ts">
	import { EvaEmergencyTrigger } from 'eva-ui-svelte/emergency';
</script>

<EvaEmergencyTrigger
	variant="emergency"
	emergency={{
		label: 'EVACUATION',
		code: 'K4-ALM-0712',
		message: 'Cage pressure lost. Proceed to the nearest shelter.',
		from: 'center',
		igniteMs: 1200,
		pulse: 'blink'
	}}
>
	RAISE EVACUATION
</EvaEmergencyTrigger>
