<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import Jp from './Jp.svelte';
	import { trail } from './nav.js';
	import { slugify } from './slugify.js';

	interface Props {
		title: string;
		jp: string;
		/** Small line above the title. */
		kicker: string;
		kickerJp: string;
		/** Large outlined numeral. */
		no?: string;
		lead: string;
		/** Section titles, in order, for the contents list. */
		contents: string[];
		children: Snippet;
	}

	let { title, jp, kicker, kickerJp, no, lead, contents, children }: Props = $props();

	const links = $derived(trail(page.data.nav));
	const at = $derived(links.findIndex((link) => link.title === title && link.jp === jp));
	const previous = $derived(links[at - 1]);
	const next = $derived(links[at + 1]);
</script>

<article class="site-article">
	<header class="site-card site-marks">
		<p class="site-card-kicker"><Jp text={kickerJp} /> {kicker}</p>
		<Jp text={jp} class="site-card-jp" />
		<h1>{title}</h1>
		{#if no}<span class="site-card-no" aria-hidden="true">{no}</span>{/if}
	</header>
	<p class="site-lead">{lead}</p>

	<div class="site-article-body">
		<div class="site-article-main">{@render children()}</div>
		<nav class="site-toc" aria-label="On this page">
			<Jp text="目次" />
			<ul>
				{#each contents as item (item)}
					<li><a href="#{slugify(item)}">{item}</a></li>
				{/each}
			</ul>
		</nav>
	</div>

	<nav class="site-pager" aria-label="Previous and next">
		{#if previous}
			<a href={previous.href} rel="prev">
				<small>Previous</small><strong>{previous.title}</strong><Jp text={previous.jp} />
			</a>
		{/if}
		{#if next}
			<a href={next.href} rel="next">
				<small>Next</small><strong>{next.title}</strong><Jp text={next.jp} />
			</a>
		{/if}
	</nav>
</article>
