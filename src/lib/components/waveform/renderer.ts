import { markBloomCanvasDirty, registerBloomCanvas } from '../../core/post-sync.js';
import { HARMONICS_SKIN, type EvaTheme, type HarmonicsSkin } from '../../core/theme.js';
import { resolveSkin } from './colors.js';
import { drawWaveform, type WaveformPicture } from './draw.js';

export interface WaveformOptions extends WaveformPicture {
	speed: number;
	paused: boolean;
	theme: EvaTheme;
}

/** CSS variables can change from a stylesheet, so a running wave re-reads them this often. */
const RESTYLE_MS = 1000;

/**
 * Runs the wave on `canvas`. `options` is read on every frame. The loop stops
 * offscreen, in hidden tabs, when paused and under reduced motion; call
 * `refresh` when the options change so that a still wave repaints.
 */
export function startWaveform(canvas: HTMLCanvasElement, options: () => WaveformOptions) {
	const box = canvas.parentElement ?? canvas;
	const ctx = canvas.getContext('2d');
	if (!ctx) return { refresh() {}, stop() {} };

	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const abort = new AbortController();
	const { signal } = abort;
	let visible = true;
	let frame = 0;
	let w = 0;
	let h = 0;
	let dpr = 1;
	let elapsed = 0;
	let last = 0;
	let skin: HarmonicsSkin | undefined;
	let styledAt = 0;

	function measure() {
		w = Math.max(80, box.clientWidth);
		h = Math.max(60, box.clientHeight);
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
	}

	function paint() {
		const o = options();
		const now = performance.now();
		if (!skin || now - styledAt > RESTYLE_MS) {
			skin = resolveSkin(canvas, HARMONICS_SKIN[o.theme]);
			styledAt = now;
		}
		ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
		drawWaveform(ctx!, w, h, elapsed, o, skin);
		markBloomCanvasDirty(canvas);
	}

	const onScreen = () => visible && !document.hidden;
	const moving = () => {
		const { paused, speed } = options();
		return onScreen() && !motion.matches && !paused && speed !== 0;
	};

	function tick(now: number) {
		frame = 0;
		if (moving()) {
			elapsed += (last ? Math.min(0.08, (now - last) / 1000) : 0.016) * options().speed;
			frame = requestAnimationFrame(tick);
		}
		last = now;
		paint();
	}

	/** Paints once, then starts or stops the loop to match the page state. */
	function sync() {
		cancelAnimationFrame(frame);
		frame = 0;
		last = 0;
		if (!onScreen()) return;
		paint();
		if (moving()) frame = requestAnimationFrame(tick);
	}

	function refresh() {
		skin = undefined;
		if (!frame) sync();
	}

	document.addEventListener('visibilitychange', sync, { signal });
	motion.addEventListener('change', sync, { signal });
	// The axis font may still be loading at the first paint of a still wave.
	document.fonts.addEventListener('loadingdone', refresh, { signal });

	const intersection = new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			sync();
		},
		{ threshold: 0.02 }
	);
	intersection.observe(box);
	const resize = new ResizeObserver(() => {
		measure();
		paint();
	});
	resize.observe(box);
	const unregister = registerBloomCanvas(canvas, paint);

	measure();
	sync();

	return {
		refresh,
		stop() {
			cancelAnimationFrame(frame);
			abort.abort();
			intersection.disconnect();
			resize.disconnect();
			unregister();
		}
	};
}
