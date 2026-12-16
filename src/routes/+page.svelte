<script lang="ts">
	import Hero from '../site/Hero.svelte';
	import Jp from '../site/Jp.svelte';
	import Monitor from '../site/Monitor.svelte';
	import Seo from '../site/Seo.svelte';
	import { grouped } from '../site/nav.js';

	let { data } = $props();
</script>

<Seo
	description="A 1995 command console as accessible Svelte 5 components: controls, gauges, charts and alarms, in three themes."
/>

<Hero count={data.nav.filter(({ group }) => group !== 'Blocks' && group !== 'Effects').length} />
<div class="site-hazard" aria-hidden="true"></div>

{#each grouped(data.nav) as group (group.id)}
	<section class="site-bank" aria-labelledby="bank-{group.id}">
		<header>
			<Jp text={group.jp} class="site-bank-jp" />
			<h2 id="bank-{group.id}">{group.id}</h2>
			<span class="site-bank-count" aria-hidden="true">
				{[...new Set([group.items[0].no, group.items.at(-1)?.no])].join('–')}
			</span>
		</header>
		<div class="site-bank-cells">
			{#each group.items as item (item.slug)}<Monitor {item} />{/each}
		</div>
	</section>
{/each}
