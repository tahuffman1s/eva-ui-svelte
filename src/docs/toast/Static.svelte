<script lang="ts">
	import { EvaToast } from 'eva-ui-svelte/toast';
</script>

<EvaToast jp="使徒識別" onDismiss={() => {}}>BLOOD TYPE CONFIRMED: PATTERN BLUE</EvaToast>
<EvaToast variant="mint" jp="正常">SYNC RATE NOMINAL</EvaToast>
<EvaToast variant="emergency" role="alert" jp="非常事態">SYNC EXCEEDS 400%</EvaToast>
