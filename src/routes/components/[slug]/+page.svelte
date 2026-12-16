<script lang="ts">
	let { data } = $props();
</script>

<svelte:head><title>{data.doc.title} · EVA-UI for Svelte</title></svelte:head>

<main style="padding: 32px; max-width: 900px; width: 100%; margin: 0 auto">
	<h1>{data.doc.title}</h1>
	{#each data.examples as { title, Demo } (title)}
		<h2>{title}</h2>
		<div style="display: grid; gap: 16px; margin-bottom: 32px"><Demo /></div>
	{/each}
</main>
