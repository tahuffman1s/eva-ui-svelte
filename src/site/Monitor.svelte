<script lang="ts">
	import type { Component } from 'svelte';
	import { loadDemo } from './demos.js';
	import Jp from './Jp.svelte';
	import { componentHref, type NavItem } from './nav.js';

	let { item }: { item: NavItem & { no: string } } = $props();
	let Demo = $state<Component>();

	/** Loads the component's main example shortly before it scrolls into view. */
	function arm(node: HTMLElement) {
		const observer = new IntersectionObserver(
			async ([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				Demo = await loadDemo(item.slug, 'Preview');
			},
			{ rootMargin: '400px' }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

<article class="site-cell" data-slug={item.slug} data-group={item.group} {@attach arm}>
	<h3>
		<a href={componentHref(item.slug)}>
			<i aria-hidden="true">{item.no}</i><span>{item.title}</span><Jp text={item.jp} />
		</a>
	</h3>
	<div class="site-live site-cell-live">
		{#if Demo}<Demo />{/if}
	</div>
</article>
