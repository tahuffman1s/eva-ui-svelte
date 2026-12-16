<script lang="ts">
	import { EVA_THEMES } from 'eva-ui-svelte';
	import Choice from './Choice.svelte';
	import { REPO } from './config.js';
	import { chooseTheme, prefs, toggleSound } from './prefs.svelte.js';
</script>

<Choice label="Theme" options={EVA_THEMES} value={prefs.theme} onchange={chooseTheme} />
<button type="button" class="site-key" aria-pressed={prefs.sound} onclick={toggleSound}>
	Sound <b>{prefs.sound ? 'on' : 'off'}</b>
</button>
<a class="site-key" href={REPO}>GitHub</a>
