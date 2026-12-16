<script lang="ts">
	import { EvaAlertFlash } from 'eva-ui-svelte/alert-flash';
</script>

<div class="box">
	<EvaAlertFlash variant="danger" word="OVERHEAT" jp="過熱" tag="CORE" contained />
</div>

<style>
	.box {
		position: relative;
		height: 220px;
		overflow: hidden;
	}
</style>
