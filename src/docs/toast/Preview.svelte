<script lang="ts">
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaToaster, toast } from 'eva-ui-svelte/toast';
</script>

<EvaButton
	variant="nominal"
	onclick={() => toast('SYNC RATE NOMINAL', { variant: 'mint', jp: '正常' })}
>
	NOMINAL TELOP
</EvaButton>
<EvaButton
	variant="primary"
	onclick={() => toast('BLOOD TYPE CONFIRMED: PATTERN BLUE', { jp: '使徒識別' })}
>
	WARNING TELOP
</EvaButton>
<EvaButton
	variant="emergency"
	onclick={() => toast('SYNC EXCEEDS 400%', { variant: 'emergency', jp: '非常事態' })}
>
	EMERGENCY TELOP
</EvaButton>
<EvaToaster />
