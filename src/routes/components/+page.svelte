<script lang="ts">
	import Jp from '../../site/Jp.svelte';
	import Seo from '../../site/Seo.svelte';
	import { componentHref, grouped } from '../../site/nav.js';

	let { data } = $props();
</script>

<Seo
	title="Components"
	description="{data.items
		.length} Svelte 5 components: controls, overlays, gauges, charts, alarms and maps."
/>

<div class="site-article">
	<header class="site-card site-marks">
		<p class="site-card-kicker"><Jp text="全部品" /> Index</p>
		<Jp text="部品総覧" class="site-card-jp" />
		<h1>Components</h1>
		<span class="site-card-no" aria-hidden="true">{data.items.length}</span>
	</header>

	{#each grouped(data.items) as group (group.id)}
		<section class="site-section site-register" aria-labelledby="group-{group.id}">
			<h2 id="group-{group.id}">{group.id} <Jp text={group.jp} /></h2>
			<ul>
				{#each group.items as item (item.slug)}
					<li>
						<a href={componentHref(item.slug)}>
							<i aria-hidden="true">{item.no}</i>
							<strong>{item.title}</strong>
							<Jp text={item.jp} />
							<span class="site-register-text">
								{item.description}
								{#if item.peers?.length}<em>Needs {item.peers.join(' and ')}.</em>{/if}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
