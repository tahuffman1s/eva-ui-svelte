import { untrack } from 'svelte';
import '../../styles/evangelion-sync.css';
import {
	aggregate,
	buildReading,
	initialReading,
	LEVEL,
	levels,
	nextState,
	offsetAt,
	resolve,
	slipAt,
	SYNC_STEP,
	TEXT_EVERY,
	type Sim
} from './model.js';
import { createStore } from './store.js';
import type {
	SyncChannel,
	SyncModel,
	SyncModelOptions,
	SyncReading,
	SyncSourceProps,
	SyncState
} from './types.js';

/**
 * The clock behind every sync part. Call it while a component initialises:
 * it owns one requestAnimationFrame loop that eases every channel's phase
 * offset between scenarios (or follows controlled offsets), steps each
 * channel's state with a little hysteresis and keeps a short offset history.
 *
 * `channels` and `options` are getters, so they stay reactive. Parts read the
 * model two ways: `model.reading` is reactive state refreshed a few times a
 * second (and at once on a state change); `model.subscribe(fn)` gets every
 * frame, for the parts that write SVG paths directly.
 *
 * The loop stops when every observed element is offscreen and while the tab
 * is hidden. Under prefers-reduced-motion it draws still frames and scenario
 * changes jump to their end.
 */
export function createSyncModel(
	channels: () => SyncChannel[] | null | undefined,
	options: () => SyncModelOptions = () => ({})
): SyncModel {
	const opt = () => options();
	const chKey = $derived(JSON.stringify(channels() ?? []));
	const threshold = $derived(opt().threshold ?? 30);
	const range = $derived(opt().range ?? 90);
	const frequency = $derived(opt().frequency ?? 1);
	const history = $derived(opt().history ?? 12);
	const enabled = $derived(opt().enabled ?? true);
	const store = $derived(
		createStore(resolve(JSON.parse(chKey) as SyncChannel[], frequency), {
			threshold,
			range,
			frequency,
			history
		})
	);
	const controlled = $derived(!!opt().offsets);
	let reading = $state.raw<SyncReading>(
		initialReading(
			untrack(() => store.channels),
			untrack(() => opt().offsets)
		)
	);

	let sim: Sim | null = null;
	let frameFn: ((t: number, force?: boolean) => void) | null = null;
	let restart: (() => void) | null = null;
	const nowS = () => performance.now() / 1000;

	/* The loop. */
	$effect(() => {
		const s = store;
		if (!enabled) return;
		return untrack(() => {
			const ch = s.channels;
			const N = Math.max(8, Math.round(s.history / SYNC_STEP));
			const t0 = nowS();
			const lv = LEVEL[opt().scenario ?? 'locked'];
			const me: Sim = {
				ch,
				seg: { t0, T: 0, s0: lv.s, s1: lv.s, l0: lv.l, l1: lv.l, w0: ch.map(() => 0) },
				scenario: opt().scenario ?? 'locked',
				hist: ch.map(() => new Float32Array(N)),
				lastT: Math.floor(t0 / SYNC_STEP) * SYNC_STEP,
				st: ch.map(() => 'lock' as SyncState),
				agg: 'lock',
				lastText: -1
			};
			for (let k = 0; k < ch.length; k++) {
				for (let j = 0; j < N; j++) {
					me.hist[k][j] = offsetAt(
						me,
						k,
						me.lastT - (N - 1 - j) * SYNC_STEP,
						opt().offsets,
						opt().spread
					);
				}
			}
			sim = me;
			const lim = s.threshold;

			const advance = (t: number) => {
				const target = Math.floor(t / SYNC_STEP) * SYNC_STEP;
				let steps = Math.round((target - me.lastT) / SYNC_STEP);
				if (steps <= 0) return;
				if (steps > N) {
					me.lastT = target - N * SYNC_STEP;
					steps = N;
				}
				for (let k = 0; k < ch.length; k++) {
					const h = me.hist[k];
					h.copyWithin(0, steps);
					for (let i = 0; i < steps; i++) {
						h[N - steps + i] = offsetAt(
							me,
							k,
							me.lastT + (i + 1) * SYNC_STEP,
							opt().offsets,
							opt().spread
						);
					}
				}
				me.lastT = target;
			};

			const draw = (t: number, force = false) => {
				const controlledOffsets = opt().offsets;
				const l = controlledOffsets ? 0 : levels(me.seg, t).l;
				const off = ch.map((_, k) => offsetAt(me, k, t, controlledOffsets, opt().spread));
				let changed = false;
				for (let k = 0; k < ch.length; k++) {
					const next = nextState(me.st[k], Math.abs(off[k]), lim);
					if (next !== me.st[k]) {
						me.st[k] = next;
						changed = true;
					}
				}
				const agg = aggregate(me.st);
				if (agg !== me.agg) {
					changed = true;
					me.agg = agg;
				}
				s.emit({
					t,
					offsets: off,
					states: me.st.slice(),
					loss: l,
					controlled: !!controlledOffsets,
					history: me.hist
				});
				if (force || changed || t - me.lastText >= TEXT_EVERY || t < me.lastText) {
					me.lastText = t;
					const next = buildReading(ch, off, me.hist, me.st, me.agg);
					reading = next;
					if (changed) opt().onStateChange?.(next);
				}
			};

			const frame = (t: number, force = false) => {
				advance(t);
				draw(t, force);
			};
			frameFn = frame;

			const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
			let visible = !document.hidden;
			let raf = 0;
			const tick = () => {
				raf = 0;
				if (!s.inView() || !visible || mq.matches || opt().paused) return;
				frame(nowS());
				raf = requestAnimationFrame(tick);
			};
			const start = () => {
				if (raf || !s.inView() || !visible) return;
				if (mq.matches || opt().paused) frame(nowS());
				else raf = requestAnimationFrame(tick);
			};
			const stop = () => {
				if (raf) cancelAnimationFrame(raf);
				raf = 0;
			};
			const detach = s.attach(() => {
				if (s.inView()) start();
				else stop();
			});
			frame(nowS(), true);
			const onVis = () => {
				visible = !document.hidden;
				if (visible) start();
				else stop();
			};
			const onMq = () => {
				stop();
				start();
			};
			document.addEventListener('visibilitychange', onVis);
			mq.addEventListener('change', onMq);
			restart = () => {
				stop();
				start();
			};
			start();
			return () => {
				stop();
				detach();
				document.removeEventListener('visibilitychange', onVis);
				mq.removeEventListener('change', onMq);
				frameFn = null;
				restart = null;
				sim = null;
			};
		});
	});

	/* A scenario change starts a transition from where the channels are now. */
	$effect(() => {
		const scenario = opt().scenario ?? 'locked';
		const duration = opt().duration ?? 6000;
		untrack(() => {
			const me = sim;
			if (!me || me.scenario === scenario) return;
			const t = nowS();
			const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			const { s, l, e } = levels(me.seg, t);
			const w0 = me.ch.map((c, k) => slipAt(me.seg, c, k, t, e));
			const lv = LEVEL[scenario];
			me.seg = {
				t0: t,
				T: reduce ? 0 : Math.max(0, duration) / 1000,
				s0: s,
				s1: lv.s,
				l0: l,
				l1: lv.l,
				w0
			};
			me.scenario = scenario;
			frameFn?.(t);
		});
	});

	/* Controlled offsets and pause: redraw now; the loop resumes or holds. */
	$effect(() => {
		void opt().offsets;
		void opt().paused;
		untrack(() => restart?.());
	});

	return {
		get channels() {
			return store.channels;
		},
		get threshold() {
			return store.threshold;
		},
		get range() {
			return store.range;
		},
		get frequency() {
			return store.frequency;
		},
		get history() {
			return store.history;
		},
		get controlled() {
			return controlled;
		},
		get reading() {
			return reading;
		},
		subscribe: (fn) => store.subscribe(fn),
		observe: (el) => store.observe(el)
	};
}

/**
 * A part's model: the one it was handed, or its own when used alone.
 * @internal
 */
export function createPartModel(props: () => SyncSourceProps): SyncModel {
	const own = createSyncModel(
		() => (props().model ? null : props().channels),
		() => {
			const {
				scenario,
				duration,
				offsets,
				threshold,
				range,
				frequency,
				history,
				paused,
				spread,
				onStateChange
			} = props();
			return {
				scenario,
				duration,
				offsets,
				threshold,
				range,
				frequency,
				history,
				paused,
				spread,
				onStateChange,
				enabled: !props().model
			};
		}
	);
	return {
		get channels() {
			return (props().model ?? own).channels;
		},
		get threshold() {
			return (props().model ?? own).threshold;
		},
		get range() {
			return (props().model ?? own).range;
		},
		get frequency() {
			return (props().model ?? own).frequency;
		},
		get history() {
			return (props().model ?? own).history;
		},
		get controlled() {
			return (props().model ?? own).controlled;
		},
		get reading() {
			return (props().model ?? own).reading;
		},
		subscribe: (fn) => (props().model ?? own).subscribe(fn),
		observe: (el) => (props().model ?? own).observe(el)
	};
}
