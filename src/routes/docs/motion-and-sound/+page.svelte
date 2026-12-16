<script lang="ts">
	import { playSfx } from 'eva-ui-svelte';
	import { EvaButton } from 'eva-ui-svelte/button';
	import Article from '../../../site/Article.svelte';
	import Code from '../../../site/Code.svelte';
	import Section from '../../../site/Section.svelte';
	import Seo from '../../../site/Seo.svelte';
	import { prefs, toggleSound } from '../../../site/prefs.svelte.js';

	let { data } = $props();

	const lead =
		'One beat for every blink, ease-out for every move, and short cues that are off by default.';
	const cues = [
		{ id: 'click', text: 'A 40 ms downward chirp on a press.' },
		{ id: 'select', text: 'Two quick rising tones when a choice changes.' },
		{ id: 'confirm', text: 'A rising two-step tone when an action completes.' },
		{ id: 'alert', text: 'A falling buzz when an alarm raises.' },
		{ id: 'cut', text: 'A 30 ms tick for a hard state change.' }
	] as const;
</script>

<Seo title="Motion and Sound" description={lead} />

<Article
	title="Motion and Sound"
	jp="動作と音"
	kicker="Guide"
	kickerJp="手引"
	{lead}
	contents={['The beat', 'Easing', 'Press and hover', 'Reduced motion', 'Sound']}
>
	<Section title="The beat">
		<p>
			Every blink and flash runs on <code>--eu-beat</code>, 500 ms, or on two beats. Alarms shown
			together stay in step, and never pass three flashes a second.
		</p>
		<div class="site-beat" aria-hidden="true">
			{#each ['一', '二', '三', '四'] as beat (beat)}<span lang="ja">{beat}</span>{/each}
		</div>
		<Code html={data.beat} name="alarm.css" />
	</Section>

	<Section title="Easing">
		<p>
			Anything that enters or answers input uses <code>--eu-ease-out</code>: fast at the start, then
			a gentle stop. Interface transitions take 100 to 200 ms. Longer sequences step on the beat.
		</p>
	</Section>

	<Section title="Press and hover">
		<p>
			Controls shrink to 0.97 while pressed. Hover styles apply only to devices with a fine pointer,
			so nothing sticks after a tap.
		</p>
		<Code html={data.press} name="control.css" />
	</Section>

	<Section title="Reduced motion">
		<p>
			Every animation follows <code>prefers-reduced-motion</code>. Press and entry movement is
			dropped, blinking stops, and canvases hold a still frame. Colour changes stay, so a change of
			state is still visible.
		</p>
	</Section>

	<Section title="Sound">
		<p>
			Cues are made with the Web Audio API, so there are no files to load. Each one is quiet and
			under 200 ms. Browsers hold audio until the first click or key press.
		</p>
		<Code html={data.sound} name="sound.ts" />
		<EvaButton onclick={toggleSound} aria-pressed={prefs.sound}>
			SOUND {prefs.sound ? 'ON' : 'OFF'}
		</EvaButton>
		<dl class="site-defs">
			{#each cues as { id, text } (id)}
				<div>
					<dt>
						<button
							type="button"
							class="site-key"
							disabled={!prefs.sound}
							aria-label="Play {id}"
							onclick={() => playSfx(id)}
						>
							{id}
						</button>
					</dt>
					<dd>{text}</dd>
				</div>
			{/each}
		</dl>
	</Section>
</Article>
