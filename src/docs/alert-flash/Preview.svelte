<script lang="ts">
	import { EvaAlertFlash } from 'eva-ui-svelte/alert-flash';
</script>

<div class="box"><EvaAlertFlash variant="emergency" contained /></div>
<div class="box"><EvaAlertFlash variant="danger" contained /></div>
<div class="box"><EvaAlertFlash variant="alert" contained /></div>

<style>
	.box {
		position: relative;
		height: 200px;
		overflow: hidden;
	}
</style>
