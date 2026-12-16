<script lang="ts">
	import Article from '../../../site/Article.svelte';
	import Code from '../../../site/Code.svelte';
	import Install from '../../../site/Install.svelte';
	import Section from '../../../site/Section.svelte';
	import Seo from '../../../site/Seo.svelte';
	import { componentHref } from '../../../site/nav.js';

	let { data } = $props();

	const lead = 'One package, one wrapper. Works in SvelteKit and in plain Vite with Svelte 5.';
	// Components that need a package of their own. Linked once their page exists.
	const peers = [
		{ name: 'three', slugs: ['topo-map'], text: 'WebGL terrain.' },
		{ name: '@xyflow/svelte', slugs: ['flow'], text: 'Pan, zoom and edges for node graphs.' },
		{ name: 'vgpu@0.6.0', slugs: ['post'], text: 'WebGPU bloom and film grain.' }
	];
	const found = (slugs: string[]) => data.nav.filter(({ slug }) => slugs.includes(slug));
</script>

<Seo title="Installation" description={lead} />

<Article
	title="Installation"
	jp="導入"
	kicker="Guide"
	kickerJp="手引"
	{lead}
	contents={[
		'Add the package',
		'SvelteKit',
		'Vite and Svelte',
		'Use a component',
		'One panel',
		'Optional peers',
		'Overlays',
		'License'
	]}
>
	<Section title="Add the package">
		<Install />
		<p>
			The package is a tarball on GitHub Releases. The link always points at the latest version. To
			pin one, copy the link from its release.
		</p>
	</Section>

	<Section title="SvelteKit">
		<p>
			Wrap the app in <code>EvaShell</code>. It loads the fonts and base styles, sets the theme, and
			holds every overlay. The root layout is the usual place.
		</p>
		<Code html={data.layout} name="src/routes/+layout.svelte" />
		<p>Every component renders on the server. There is nothing to configure.</p>
	</Section>

	<Section title="Vite and Svelte">
		<p>
			The same wrapper goes in the root component. Fonts are bundled, so no link tags are needed.
		</p>
		<Code html={data.app} name="src/App.svelte" />
	</Section>

	<Section title="Use a component">
		<p>
			Each component has its own entry point, and brings only its own styles. Most are also exported
			from <code>eva-ui-svelte</code>.
		</p>
		<Code html={data.use} name="Upload.svelte" />
	</Section>

	<Section title="One panel">
		<p>
			The shell fills the viewport by default. Add <code>inline</code> to size it to its content and put
			a single panel in an existing page. Styles stay inside the shell.
		</p>
		<Code html={data.inline} name="Panel.svelte" />
	</Section>

	<Section title="Optional peers">
		<p>
			Three packages are large, so they are not installed for you. Add one only for the component
			that needs it. Those components are imported from their own path, never from <code>
				eva-ui-svelte
			</code>.
		</p>
		<dl class="site-defs">
			{#each peers as { name, slugs, text } (name)}
				<div>
					<dt><code>{name}</code></dt>
					<dd>
						{text}
						{#each found(slugs) as { slug, title } (slug)}
							Used by <a href={componentHref(slug)}>{title}</a>.
						{/each}
					</dd>
				</div>
			{/each}
		</dl>
	</Section>

	<Section title="Overlays">
		<p>
			Dialogs, popovers, tooltips and toasts are placed inside the shell element, not at the end of
			<code>body</code>. They need its theme tokens. Keep <code>transform</code> and
			<code>filter</code> off the shell, or fixed overlays lose the viewport as their frame.
		</p>
	</Section>

	<Section title="License">
		<p>MIT, the same as the original. Use it in personal, open-source and commercial projects.</p>
	</Section>
</Article>
