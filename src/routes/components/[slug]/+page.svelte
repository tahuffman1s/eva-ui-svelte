<script lang="ts">
	import ApiTable from '../../../site/ApiTable.svelte';
	import Article from '../../../site/Article.svelte';
	import Code from '../../../site/Code.svelte';
	import Install from '../../../site/Install.svelte';
	import Section from '../../../site/Section.svelte';
	import Seo from '../../../site/Seo.svelte';
	import Stage from '../../../site/Stage.svelte';
	import { GROUPS } from '../../../site/nav.js';

	let { data } = $props();

	const doc = $derived(data.doc);
	const no = $derived(data.nav.findIndex(({ slug }) => slug === data.slug) + 1);
	const contents = $derived([...doc.examples.map(({ title }) => title), 'Import', 'API']);
</script>

<Seo title={doc.title} description={doc.description} />

{#key data.slug}
	<Article
		title={doc.title}
		jp={doc.jp}
		kicker={doc.group}
		kickerJp={GROUPS.find(({ id }) => id === doc.group)?.jp ?? ''}
		no={String(no).padStart(2, '0')}
		lead={doc.description}
		{contents}
	>
		{#each doc.examples as { title, text }, i (title)}
			<Section {title} jp={i === 0 ? '実演' : undefined}>
				{#if text}<p>{text}</p>{/if}
				<Stage {title} Demo={data.demos[i]} html={data.sources[i]} />
			</Section>
		{/each}

		<Section title="Import" jp="導入">
			<Code html={data.importLine} name="Import line" />
			{#if data.peerInstall}
				<p>
					Also needs {#each doc.peers ?? [] as peer, i (peer)}{i ? ' and ' : ''}<code>
							{peer}
						</code>{/each}. Install it next to <code>eva-ui-svelte</code>.
				</p>
				<Install target={data.peerInstall} />
			{/if}
		</Section>

		<Section title="API" jp="仕様">
			{#each doc.api as { component, props } (component)}<ApiTable {component} {props} />{/each}
		</Section>
	</Article>
{/key}
