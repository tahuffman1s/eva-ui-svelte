<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { EvaShell } from 'eva-ui-svelte';
	import Drawer from '../site/Drawer.svelte';
	import Footer from '../site/Footer.svelte';
	import SideNav from '../site/SideNav.svelte';
	import TopBar from '../site/TopBar.svelte';
	import type { NavItem } from '../site/nav.js';
	import { prefs, restorePrefs } from '../site/prefs.svelte.js';
	import '../site/site.css';
	import '../site/home.css';

	let { data, children } = $props();

	let menu = $state(false);
	let searching = $state(false);
	let Search = $state<Component<{ open?: boolean; nav: NavItem[] }, object, 'open'>>();

	// The home page uses the full width. Its index lives in the drawer.
	const wide = $derived(page.route.id === '/');

	onMount(restorePrefs);
	afterNavigate(() => {
		menu = false;
		searching = false;
	});

	async function search() {
		Search ??= (await import('../site/Search.svelte')).default;
		menu = false;
		searching = true;
	}

	function shortcut(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			if (searching) searching = false;
			else void search();
		}
	}
</script>

<svelte:window onkeydown={shortcut} />

<EvaShell theme={prefs.theme} class="site">
	<a class="site-skip" href="#main">Skip to content</a>
	<TopBar onmenu={() => (menu = true)} onsearch={search} />
	<div class="site-frame" data-wide={wide || undefined}>
		{#if !wide}
			<nav class="site-side" aria-label="Index" data-scroll>
				<SideNav nav={data.nav} />
			</nav>
		{/if}
		<div class="site-column">
			<main id="main" tabindex="-1">{@render children()}</main>
			<Footer />
		</div>
	</div>
	<Drawer bind:open={menu} nav={data.nav} />
	{#if Search}<Search bind:open={searching} nav={data.nav} />{/if}
</EvaShell>
