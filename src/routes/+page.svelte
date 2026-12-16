<script lang="ts">
	import { resolve } from '$app/paths';
	import { pages } from '../docs/index.js';
</script>

<ul>
	{#each pages as { slug, doc } (slug)}
		<li><a href={resolve('/components/[slug]', { slug })}>{doc.title}</a></li>
	{/each}
</ul>
