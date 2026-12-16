<script lang="ts">
	import { page } from '$app/state';
	import { SITE_ORIGIN } from './config.js';

	let { title, description }: { title?: string; description: string } = $props();

	const full = $derived(title ? `${title} · EVA-UI for Svelte` : 'Evangelion UI for Svelte 5');
	const url = $derived(SITE_ORIGIN + page.url.pathname);
	const image = `${SITE_ORIGIN}/eva-ui-svelte/social.png`;
</script>

<svelte:head>
	<title>{full}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="EVA-UI for Svelte" />
	<meta property="og:title" content={full} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Evangelion UI for Svelte 5, beside a hexagonal field" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
