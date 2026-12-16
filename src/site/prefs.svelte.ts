import { EVA_THEMES, playSfx, setSfxEnabled, type EvaTheme } from 'eva-ui-svelte';

// app.html applies the same theme before first paint. Keep the key and the order in step.
const THEME_KEY = 'eva-theme';
const SOUND_KEY = 'eva-sound';

export const prefs = $state({ theme: 'original' as EvaTheme, sound: false });

function read(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function write(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// Storage is blocked. The choice lasts until the page closes.
	}
}

const asTheme = (value: string | null) => EVA_THEMES.find(({ id }) => id === value)?.id;

/** ?theme= wins over the saved choice and is not saved. */
export function restorePrefs() {
	const wanted = new URL(location.href).searchParams.get('theme');
	prefs.theme = asTheme(wanted) ?? asTheme(read(THEME_KEY)) ?? 'original';
	prefs.sound = read(SOUND_KEY) === 'on';
	setSfxEnabled(prefs.sound);
}

export function chooseTheme(theme: EvaTheme) {
	prefs.theme = theme;
	write(THEME_KEY, theme);
	playSfx('select');
}

export function toggleSound() {
	prefs.sound = !prefs.sound;
	setSfxEnabled(prefs.sound);
	write(SOUND_KEY, prefs.sound ? 'on' : 'off');
	playSfx('confirm');
}
