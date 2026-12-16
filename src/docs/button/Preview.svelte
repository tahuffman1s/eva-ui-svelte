<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';

	let activations = $state(0);
</script>

<EvaButton variant="primary" onclick={() => activations++}>EXECUTE DIRECTIVE</EvaButton>
<EvaButton>STANDBY MODE</EvaButton>
<EvaButton disabled>LOCKED</EvaButton>
<p>ACTIVATIONS: {String(activations).padStart(3, '0')}</p>
