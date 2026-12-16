<script lang="ts">
	import { EVA_THEMES, EvaShell, type EvaTheme } from 'eva-ui-svelte';
	import { EvaButton } from 'eva-ui-svelte/button';
	import { EvaProgress } from 'eva-ui-svelte/progress';
	import Article from '../../../site/Article.svelte';
	import Code from '../../../site/Code.svelte';
	import Section from '../../../site/Section.svelte';
	import Seo from '../../../site/Seo.svelte';
	import { componentHref } from '../../../site/nav.js';
	import { chooseTheme, prefs } from '../../../site/prefs.svelte.js';

	let { data } = $props();

	const post = $derived(data.nav.find(({ slug }) => slug === 'post'));
	const lead = 'Three themes, the tokens behind them, and how to switch or add one.';
	const looks: Record<EvaTheme, string> = {
		original:
			'The 1995 broadcast look and the default. Amber live values, vermilion alarms and mint for nominal, on near-black. Condensed telop type, with Mincho for kanji. Active parts glow.',
		modern:
			'Geist on near-black zinc, with square solid cards and tracked labels. Data keeps its colour: gold for live values, red for alarms, blue for a second series.',
		mono: 'Modern with the colour removed. Pure greys and no glow. Alarms read as white, so say the state in words or shape too.'
	};
</script>

<Seo title="Theming" description={lead} />

<Article
	title="Theming"
	jp="配色"
	kicker="Guide"
	kickerJp="手引"
	{lead}
	contents={[
		'The three themes',
		'Switching',
		'Tokens',
		'Modern and Mono tokens',
		'Reading the theme',
		'Glow',
		'Adding a theme'
	]}
>
	<Section title="The three themes">
		<p>
			A component keeps the same markup, geometry and drawing in every theme. Only colour, type and
			finish change.
		</p>
		<div class="site-looks">
			{#each EVA_THEMES as { id, label } (id)}
				<EvaShell inline theme={id} class="site-look">
					<h3>{label}</h3>
					<p>{looks[id]}</p>
					<EvaProgress label="CORE MIGRATION" value={62} showValue tone="amber" />
					<EvaProgress label="HULL STRESS" value={88} showValue tone="red" />
					<EvaButton
						variant="primary"
						disabled={prefs.theme === id}
						onclick={() => chooseTheme(id)}
					>
						{prefs.theme === id ? 'IN USE' : `USE ${label}`}
					</EvaButton>
				</EvaShell>
			{/each}
		</div>
	</Section>

	<Section title="Switching">
		<p>
			Pass <code>theme</code> to <code>EvaShell</code>. Change it at any time. Nothing remounts.
		</p>
		<Code html={data.switcher} name="+layout.svelte" />
	</Section>

	<Section title="Tokens">
		<p>
			Every colour comes from a custom property on <code>.eu-shell</code>. Use the same properties
			in your own CSS and it follows the theme. These are the Original values.
		</p>
		<Code html={data.tokens} name="Original tokens" />
		<p>
			Type is a token too: <code>--eva-telop</code> for labels, <code>--eva-mono</code> for
			readouts,
			<code>--eva-display</code> for numerals, <code>--eva-serif</code> and
			<code>--eva-mincho</code> for titles.
		</p>
	</Section>

	<Section title="Modern and Mono tokens">
		<p>
			Both set the same <code>--eu-*</code> names from a smaller <code>--fx-*</code> set. Mono swaps that
			set for greys. The font tokens point to Geist.
		</p>
		<Code html={data.modern} name="Modern tokens" />
	</Section>

	<Section title="Reading the theme">
		<p>
			Prefer CSS. For canvas and other drawing that CSS cannot reach, call <code>getEva()</code>. It
			is reactive, so read <code>eva.theme</code> inside <code>$derived</code> and do not destructure
			it.
		</p>
		<Code html={data.read} name="Gauge.svelte" />
	</Section>

	<Section title="Glow">
		<p>
			<code>--eu-glow</code> and <code>--eu-alert-glow</code> light the active parts in Original.
			Set
			<code>postProcessing</code> to false for flat output. Mono is always flat.
		</p>
		<Code html={data.halation} name="Without glow" />
		{#if post}
			<p>
				Modern and Mono can add film grain, a light vignette and bloom with
				<a href={componentHref(post.slug)}>{post.title}</a>. It needs WebGPU. Without it the app
				looks the same, minus the effect.
			</p>
		{/if}
	</Section>

	<Section title="Adding a theme">
		<p>A theme is a block of tokens. Put them on a class and pass the class to the shell.</p>
		<Code html={data.night} name="night.css" />
		<Code html={data.nightUse} name="App.svelte" />
		<p>
			Canvas components such as the hex field take their colours from the base theme, so start from
			the nearest one. Check the alarm colour on everything that uses <code>--eu-alert</code>.
		</p>
	</Section>
</Article>
