import { highlight } from '../../../site/highlight.server.js';

export const load = () => ({
	beat: highlight(
		`.my-alarm {
	animation: my-blink calc(var(--eu-beat) * 2) steps(1, end) infinite;
}

@media (prefers-reduced-motion: reduce) {
	.my-alarm { animation: none; }
}`,
		'css'
	),
	press: highlight(
		`.my-control {
	transition: scale 120ms var(--eu-ease-out);
}
.my-control:not(:disabled):active {
	scale: 0.97;
}

@media (hover: hover) and (pointer: fine) {
	.my-control:hover { color: var(--eu-accent); }
}
@media (prefers-reduced-motion: reduce) {
	.my-control:active { scale: none; }
}`,
		'css'
	),
	sound: highlight(
		`import { playSfx, setSfxEnabled } from 'eva-ui-svelte/sfx';

setSfxEnabled(true); // silent until you call this
playSfx('confirm');`,
		'ts'
	)
});
