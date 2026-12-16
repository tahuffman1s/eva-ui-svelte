<script lang="ts">
	import { resolve } from '$app/paths';
	import Controls from './Controls.svelte';
	import Mark from './Mark.svelte';

	interface Props {
		onmenu: () => void;
		onsearch: () => void;
	}

	let { onmenu, onsearch }: Props = $props();
</script>

<header class="site-top">
	<button type="button" class="site-key site-top-menu" aria-haspopup="dialog" onclick={onmenu}>
		Index
	</button>
	<a class="site-brand" href={resolve('/')}>
		<Mark />
		<strong>EVA-UI</strong> <span>Svelte</span>
	</a>
	<button
		type="button"
		class="site-key site-top-search"
		aria-haspopup="dialog"
		aria-keyshortcuts="Control+K Meta+K"
		onclick={onsearch}
	>
		<span>Search</span><kbd>Ctrl K</kbd>
	</button>
	<div class="site-top-controls"><Controls /></div>
</header>
