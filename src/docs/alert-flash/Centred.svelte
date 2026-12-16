<script lang="ts">
	import { EvaAlertFlash } from 'eva-ui-svelte/alert-flash';
</script>

<div class="box">
	<EvaAlertFlash
		variant="alert"
		word="LOCKDOWN"
		tag="SECTOR 7"
		align="center"
		speed={0.2}
		rate={1}
		contained
	/>
</div>

<style>
	.box {
		position: relative;
		height: 220px;
		overflow: hidden;
	}
</style>
