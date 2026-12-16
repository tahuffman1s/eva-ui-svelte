<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Jp from './Jp.svelte';
	import { componentHref, grouped, guides, type NavItem } from './nav.js';

	let { nav }: { nav: NavItem[] } = $props();

	const here = $derived(page.params.slug ?? page.route.id);
	const current = (id: string) => (here === id ? 'page' : undefined);

	/** Brings the current link into view without moving the page. */
	function reveal(list: HTMLElement) {
		void here;
		const link = list.querySelector<HTMLElement>('[aria-current]');
		const box = list.closest<HTMLElement>('[data-scroll]');
		if (!link || !box) return;
		const offset = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
		if (offset < 0 || offset > box.clientHeight - 40)
			box.scrollTop += offset - box.clientHeight / 3;
	}
</script>

<div class="site-nav" {@attach reveal}>
	<h2><Jp text="手引" /> Guide</h2>
	<ul>
		{#each guides() as { href, route, title, jp } (route)}
			<li><a {href} aria-current={current(route)}><span>{title}</span><Jp text={jp} /></a></li>
		{/each}
		<li>
			<a href={resolve('components/')} aria-current={current('/components')}>
				<span>All components</span><Jp text="総覧" />
			</a>
		</li>
	</ul>
	{#each grouped(nav) as group (group.id)}
		<h2><Jp text={group.jp} /> {group.id}</h2>
		<ul>
			{#each group.items as { slug, title, jp, no } (slug)}
				<li>
					<a href={componentHref(slug)} aria-current={current(slug)}>
						<i aria-hidden="true">{no}</i><span>{title}</span><Jp text={jp} />
					</a>
				</li>
			{/each}
		</ul>
	{/each}
</div>
