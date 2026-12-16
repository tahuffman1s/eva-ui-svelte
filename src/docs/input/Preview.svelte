<script lang="ts">
	import { EvaInput, EvaTextarea } from 'eva-ui-svelte/input';

	let code = $state('CODE: 418-AAA');
	let log = $state('Pattern Blue detected at 380m. Counter-field standing by.');
</script>

<div class="eu-field">
	<label class="eu-field-label" for="eva-code-in">DIRECTIVE ACCESS CODE</label>
	<EvaInput id="eva-code-in" placeholder="ENTER CODE..." clearable bind:value={code} />
</div>
<div class="eu-field">
	<label class="eu-field-label" for="eva-report-ta">BRIDGE OPERATOR LOG</label>
	<EvaTextarea id="eva-report-ta" rows={3} bind:value={log} />
</div>
