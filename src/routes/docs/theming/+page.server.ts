import { highlight } from '../../../site/highlight.server.js';

export const load = () => ({
	switcher: highlight(
		`<script lang="ts">
	import { EVA_THEMES, EvaShell, type EvaTheme } from 'eva-ui-svelte';

	let { children } = $props();
	let theme = $state<EvaTheme>('original');
</script>

<EvaShell {theme}>
	<select bind:value={theme} aria-label="Theme">
		{#each EVA_THEMES as { id, label } (id)}
			<option value={id}>{label}</option>
		{/each}
	</select>
	{@render children()}
</EvaShell>`,
		'svelte'
	),
	tokens: highlight(
		`.eu-shell {
	--eu-bg: #060405;
	--eu-surface: #0b0607;
	--eu-surface-2: #12090a;
	--eu-accent: #f08724;       /* amber, live values */
	--eu-accent-ink: #060405;   /* text on an accent fill */
	--eu-border: rgba(240, 135, 36, 0.5);
	--eu-border-soft: rgba(240, 135, 36, 0.24);
	--eu-ink: #f4e8dc;
	--eu-muted: rgba(244, 232, 220, 0.62);
	--eu-mint: #5ee39b;         /* nominal */
	--eu-alert: #e31c18;        /* vermilion, alarm */
	--eu-alert-lift: #4a0700;   /* text on an alarm fill */
	--eu-blue: #4c96ff;
	--eu-glow: 0 0 12px rgba(240, 135, 36, 0.42);
	--eu-alert-glow: 0 0 14px rgba(227, 28, 24, 0.55);
	--eu-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
	--eu-beat: 500ms;
}`,
		'css'
	),
	modern: highlight(
		`.eu-shell[data-fui] {
	--fx-ink: #09090b;      /* page */
	--fx-white: #fafafa;    /* text */
	--fx-grey: #9f9fa9;     /* muted text */
	--fx-yellow: #d5b465;   /* live data */
	--fx-red: #e0361c;      /* alarm */
	--fx-blue: #5a69c4;     /* second series */
	--fx-card: #18181b;
	--fx-line: rgba(255, 255, 255, 0.1);
	--fx-line-2: rgba(255, 255, 255, 0.15);
	--fx-radius: 0px;
}`,
		'css'
	),
	read: highlight(
		`<script lang="ts">
	import { getEva } from 'eva-ui-svelte';

	const eva = getEva();
	const stroke = $derived(eva.theme === 'original' ? 2 : 1);
</script>`,
		'svelte'
	),
	night: highlight(
		`.eu-shell.night {
	--eu-bg: #05070a;
	--eu-surface: #0a0e14;
	--eu-surface-2: #10161f;
	--eu-accent: #7fd1ff;
	--eu-accent-ink: #05070a;
	--eu-border: rgba(127, 209, 255, 0.5);
	--eu-border-soft: rgba(127, 209, 255, 0.24);
	--eu-ink: #e6eef5;
	--eu-muted: rgba(230, 238, 245, 0.62);
	--eu-glow: 0 0 12px rgba(127, 209, 255, 0.4);
}`,
		'css'
	),
	nightUse: highlight(`<EvaShell class="night">…</EvaShell>`, 'svelte'),
	halation: highlight(`<EvaShell postProcessing={false}>…</EvaShell>`, 'svelte')
});
