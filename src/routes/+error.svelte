<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { EvaButton } from 'eva-ui-svelte/button';
	import Jp from '../site/Jp.svelte';

	const lost = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{page.status} · EVA-UI for Svelte</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="site-lost site-marks">
	<div class="site-hazard" aria-hidden="true"></div>
	<Jp text={lost ? '信号消失' : '異常発生'} class="site-lost-jp" />
	<h1><span>{page.status}</span> {lost ? 'No signal' : 'Fault'}</h1>
	<p>{lost ? 'Nothing lives at this address.' : page.error?.message}</p>
	<div class="site-hero-actions">
		<EvaButton variant="primary" href={resolve('components/')}>All components</EvaButton>
		<EvaButton href={resolve('/')}>Home</EvaButton>
	</div>
</div>
