<script lang="ts">
	import Jp from './Jp.svelte';
	import { REPO, UPSTREAM } from './config.js';
</script>

<footer class="site-foot">
	<div class="site-hazard" aria-hidden="true"></div>
	<div class="site-foot-row">
		<p>
			Design and original React components: <a href={UPSTREAM}>Evangelion UI</a> by @spaces_sc, MIT.
			<br />Svelte port: <a href={REPO}>eva-ui-svelte</a>, MIT.
		</p>
		<p>
			An unofficial fan project. Not affiliated with or endorsed by the Evangelion rights holders.
		</p>
		<Jp text="終劇" class="site-foot-end" />
	</div>
</footer>
