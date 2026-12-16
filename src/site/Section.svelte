<script lang="ts">
	import type { Snippet } from 'svelte';
	import Jp from './Jp.svelte';
	import { slugify } from './slugify.js';

	let { title, jp, children }: { title: string; jp?: string; children: Snippet } = $props();
</script>

<section class="site-section" id={slugify(title)}>
	<h2>
		<a href="#{slugify(title)}">{title}</a>
		{#if jp}<Jp text={jp} />{/if}
	</h2>
	{@render children()}
</section>
