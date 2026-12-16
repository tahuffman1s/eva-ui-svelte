import { markBloomCanvasDirty, registerBloomCanvas } from '../../core/post-sync.js';
import { FIELD_SKIN, type EvaTheme } from '../../core/theme.js';
import { drawField, drawSpread, spreadThresholds } from './draw.js';
import { RIPPLE_MS, type Ripple } from './energy.js';
import { advance, clamp01, reachAt, type SpreadClock } from './spread.js';
import type { EvaHexFieldCurve, EvaHexFieldMode } from './types.js';

export interface HexFieldOptions {
	mode: EvaHexFieldMode;
	intensity: number;
	interactive: boolean;
	theme: EvaTheme;
	spreadDuration: number;
	spreadCurve: EvaHexFieldCurve;
	spreadLoop: boolean;
	spreadProgress: number | undefined;
}

/**
 * Runs the field on `canvas`. `options` is read on every frame. The loop stops
 * offscreen, in hidden tabs and under reduced motion; call `refresh` when the
 * options change so that a still field repaints.
 */
export function startHexField(canvas: HTMLCanvasElement, options: () => HexFieldOptions) {
	const stage = canvas.parentElement ?? canvas;
	const ctx = canvas.getContext('2d');
	if (!ctx) return { refresh() {}, stop() {} };

	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const abort = new AbortController();
	const { signal } = abort;
	let visible = true;
	let frame = 0;
	let w = 0;
	let h = 0;
	let pointer: { x: number; y: number } | null = null;
	let ripples: Ripple[] = [];
	let clock: SpreadClock = { t: 0, hold: 0 };
	let last = 0;
	let wasSpread = false;
	let thresholds: Float32Array | undefined;

	function measure() {
		w = Math.max(200, Math.floor(canvas.clientWidth || 320));
		h = Math.max(180, Math.floor(canvas.clientHeight || 220));
		thresholds = undefined;
	}

	function spreadShare(now: number, o: HexFieldOptions): number {
		if (!wasSpread) {
			clock = { t: 0, hold: 0 };
			last = 0;
		}
		const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
		last = now;
		if (o.spreadProgress !== undefined) return clamp01(o.spreadProgress);
		if (motion.matches) return 1;
		clock = advance(clock, dt, o.spreadDuration, o.spreadLoop);
		return reachAt(o.spreadCurve, clock.t);
	}

	function draw(now: number) {
		const o = options();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = Math.round(w * dpr);
		const height = Math.round(h * dpr);
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
		}
		ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
		const t = motion.matches ? 0 : now / 1000;
		const skin = FIELD_SKIN[o.theme];
		if (o.mode === 'spread') {
			const share = spreadShare(now, o);
			thresholds ??= spreadThresholds(w, h);
			drawSpread(ctx!, w, h, t, share, thresholds, skin);
		} else {
			ripples = ripples.filter((ripple) => now - ripple.t < RIPPLE_MS);
			drawField(
				ctx!,
				w,
				h,
				now,
				t,
				{
					mode: o.mode,
					intensity: o.intensity,
					pointer: o.interactive ? pointer : null,
					ripples
				},
				skin
			);
		}
		wasSpread = o.mode === 'spread';
		markBloomCanvasDirty(canvas);
	}

	const still = () => motion.matches || !visible || document.hidden;

	function tick(now: number) {
		frame = 0;
		draw(now);
		if (!still()) frame = requestAnimationFrame(tick);
	}

	/** Paints once, then starts or stops the loop to match the page state. */
	function sync() {
		cancelAnimationFrame(frame);
		frame = 0;
		if (!visible || document.hidden) return;
		draw(performance.now());
		if (!still()) frame = requestAnimationFrame(tick);
	}

	function position(event: MouseEvent) {
		const box = canvas.getBoundingClientRect();
		return {
			x: (event.clientX - box.left) / box.width,
			y: (event.clientY - box.top) / box.height
		};
	}

	stage.addEventListener('pointermove', (event) => (pointer = position(event)), { signal });
	stage.addEventListener('pointerleave', () => (pointer = null), { signal });
	stage.addEventListener(
		'click',
		(event) => {
			if (options().interactive) ripples.push({ ...position(event), t: performance.now() });
		},
		{ signal }
	);
	document.addEventListener('visibilitychange', sync, { signal });
	motion.addEventListener('change', sync, { signal });

	const intersection = new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			sync();
		},
		{ threshold: 0.05 }
	);
	intersection.observe(stage);
	const resize = new ResizeObserver(() => {
		measure();
		draw(performance.now());
	});
	resize.observe(stage);
	const unregister = registerBloomCanvas(canvas, () => draw(performance.now()));

	measure();
	sync();

	return {
		refresh() {
			if (!frame) sync();
		},
		stop() {
			cancelAnimationFrame(frame);
			abort.abort();
			intersection.disconnect();
			resize.disconnect();
			unregister();
		}
	};
}
