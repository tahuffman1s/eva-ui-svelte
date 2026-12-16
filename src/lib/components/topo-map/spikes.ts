import type { TopoTone } from './types.js';

export interface NormalizedSpike {
	wx: number;
	wz: number;
	amplitude: number;
	radiusWorld: number;
	sharpness: number;
	harmonics: number;
	gauge: boolean;
	label?: string;
	tone: TopoTone;
}

// Mirrors the exact Evangelion sharp cusp GLSL spike formula so markers & clearance match 1:1
export function evalSpikesAt(wx: number, wz: number, spikes: NormalizedSpike[], blend = 1) {
	if (blend <= 0.0001) return 0;
	let total = 0;
	for (let i = 0; i < spikes.length; i++) {
		const sp = spikes[i];
		const amp = sp.amplitude * blend;
		if (amp <= 0.0001) continue;
		const sig = Math.max(0.12, sp.radiusWorld);
		const sharp = Math.max(0.45, Math.min(1.4, sp.sharpness));
		const dx = wx - sp.wx;
		const dz = wz - sp.wz;
		const rMain = Math.hypot(dx * 2.25, dz * 1.15);
		let h = Math.exp(-Math.pow(rMain / (sig * 0.22), sharp));
		h += 0.12 * Math.exp(-Math.hypot(dx, dz) / (sig * 0.78));
		if (sp.harmonics > 0.5) {
			const r1 = Math.hypot((dx + sig * 0.34) * 2.25, (dz - sig * 0.24) * 1.35);
			const r2 = Math.hypot((dx - sig * 0.3) * 2.25, (dz - sig * 0.14) * 1.35);
			const r3 = Math.hypot((dx + sig * 0.18) * 2.15, (dz + sig * 0.26) * 1.35);
			const r4 = Math.hypot((dx - sig * 0.46) * 2.1, (dz + sig * 0.12) * 1.35);
			h += 0.54 * Math.exp(-Math.pow(r1 / (sig * 0.15), sharp));
			h += 0.44 * Math.exp(-Math.pow(r2 / (sig * 0.14), sharp));
			h += 0.34 * Math.exp(-Math.pow(r3 / (sig * 0.14), sharp));
			h += 0.22 * Math.exp(-Math.pow(r4 / (sig * 0.13), sharp));
		}
		total += amp * h;
	}
	return total;
}

/**
 * Evangelion 24fps eruption curve (from https://i.imgur.com/Y9WPYt1.mp4):
 * - 0..45ms: brief crisp 14% precursor twitch
 * - 45..135ms: rapid snap-up to 94%
 * - 135..195ms: hard lock to 100% (stays dead-still, zero rubber bounce)
 */
export function spikeEruptionCurve(elapsedSec: number): number {
	if (elapsedSec <= 0) return 0;
	if (elapsedSec < 0.045) return 0.14 * (elapsedSec / 0.045);
	if (elapsedSec < 0.135) {
		const t = (elapsedSec - 0.045) / 0.09;
		return 0.14 + 0.8 * (1 - (1 - t) * (1 - t));
	}
	if (elapsedSec < 0.195) {
		const t = (elapsedSec - 0.135) / 0.06;
		return 0.94 + 0.06 * t;
	}
	return 1;
}

/** Drives spikes up (snap, then hold), down, and blinks the gauge while they stand. */
export class SpikeAnimator {
	spikes: NormalizedSpike[];
	phase: 'idle' | 'erupting' | 'active' | 'retracting';
	timer: number;
	blend: number;
	#signature: string;

	constructor(initial: NormalizedSpike[]) {
		const up = initial.length > 0;
		this.spikes = initial;
		this.phase = up ? 'active' : 'idle';
		this.timer = up ? 0.5 : 0;
		this.blend = up ? 1 : 0;
		this.#signature = signatureOf(initial);
	}

	/** Erupts again when the spikes moved, retracts when there are none left. */
	set(next: NormalizedSpike[]) {
		const previous = this.#signature;
		this.#signature = signatureOf(next);
		if (next.length > 0) {
			this.spikes = next;
			if (previous !== this.#signature) {
				this.phase = 'erupting';
				this.timer = 0;
				this.blend = 0;
			}
		} else if (this.blend > 0.001) {
			this.phase = 'retracting';
			this.timer = 0;
		} else {
			this.phase = 'idle';
		}
	}

	/** Steps the animation. Returns whether the blend is changing. */
	advance(dt: number, still: boolean): boolean {
		if (this.phase === 'idle') return false;
		this.timer += dt;
		if (this.phase === 'active') {
			this.blend = 1;
			return false;
		}
		if (this.phase === 'erupting') {
			this.blend = still ? 1 : spikeEruptionCurve(this.timer);
			if (this.blend >= 1) this.phase = 'active';
			return true;
		}
		const p = Math.min(1, this.timer / 0.12);
		this.blend = still ? 0 : 1 - p * p;
		if (this.blend <= 0.001) {
			this.blend = 0;
			this.phase = 'idle';
			this.spikes = [];
		}
		return true;
	}

	/** The spikes to draw now. */
	get visible(): NormalizedSpike[] {
		return this.blend > 0.001 ? this.spikes : [];
	}

	gaugeVisible(still: boolean): boolean {
		if (this.phase !== 'active' || this.visible.length === 0) return false;
		const elapsed = this.timer - 0.34;
		return still || (elapsed >= 0 && elapsed % 0.52 < 0.24);
	}
}

const signatureOf = (spikes: NormalizedSpike[]) =>
	spikes.map((s) => `${s.wx.toFixed(2)},${s.wz.toFixed(2)},${s.amplitude}`).join('|');
