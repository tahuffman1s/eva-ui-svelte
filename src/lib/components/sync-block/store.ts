import type { ResolvedSyncChannel, SyncFrame, SyncModel } from './types.js';

export type SyncConfig = { threshold: number; range: number; frequency: number; history: number };

export type SyncStore = SyncConfig & {
	channels: ResolvedSyncChannel[];
	subscribe: SyncModel['subscribe'];
	observe: SyncModel['observe'];
	emit: (f: SyncFrame) => void;
	inView: () => boolean;
	/** Starts watching the observed elements; returns the cleanup. */
	attach: (onChange: () => void) => () => void;
};

/** Subscribers and visibility tracking, stable per configuration and shared by every part. */
export function createStore(channels: ResolvedSyncChannel[], cfg: SyncConfig): SyncStore {
	const listeners = new Set<(f: SyncFrame) => void>();
	const els = new Set<Element>();
	const shown = new Set<Element>();
	let io: IntersectionObserver | null = null;
	let last: SyncFrame | null = null;
	let changed: (() => void) | null = null;
	return {
		...cfg,
		channels,
		subscribe(fn) {
			listeners.add(fn);
			if (last) fn(last);
			return () => {
				listeners.delete(fn);
			};
		},
		observe(el) {
			if (!el) return () => {};
			els.add(el);
			io?.observe(el);
			return () => {
				els.delete(el);
				shown.delete(el);
				io?.unobserve(el);
				changed?.();
			};
		},
		emit(f) {
			last = f;
			for (const fn of listeners) fn(f);
		},
		inView: () => els.size === 0 || shown.size > 0,
		attach(onChange) {
			changed = onChange;
			io = new IntersectionObserver(
				(entries) => {
					for (const e of entries) {
						if (e.isIntersecting) shown.add(e.target);
						else shown.delete(e.target);
					}
					onChange();
				},
				{ threshold: 0.01 }
			);
			for (const el of els) io.observe(el);
			return () => {
				io?.disconnect();
				io = null;
				changed = null;
				shown.clear();
				last = null;
			};
		}
	};
}
