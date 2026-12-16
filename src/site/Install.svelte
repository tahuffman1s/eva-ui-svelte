<script lang="ts">
	import Choice from './Choice.svelte';
	import CopyButton from './CopyButton.svelte';
	import { PACKAGE_MANAGERS, TARBALL } from './config.js';

	let { target = TARBALL }: { target?: string } = $props();
	let manager = $state('pnpm');

	const add = $derived(PACKAGE_MANAGERS.find(({ id }) => id === manager)!.add);
</script>

<div class="site-code site-install">
	<div class="site-bar">
		<Choice label="Package manager" options={PACKAGE_MANAGERS} bind:value={manager} />
		<CopyButton text={() => `${add} ${target}`} label="Copy install command" />
	</div>
	<p class="site-install-line"><code><b>{add}</b> {target}</code></p>
</div>
