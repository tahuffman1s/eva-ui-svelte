import { computeMaxDist, computePanLimit } from './camera.js';
import { DEG, MAX_PITCH, MIN_DIST, MIN_PITCH, TAN_HALF_V, VIEW_ANGLES } from './constants.js';
import type { TopoViewPreset } from './types.js';

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const clampPitch = (rad: number) => clamp(rad, MIN_PITCH, MAX_PITCH);

interface Pose {
	yaw: number;
	pitch: number;
	dist: number;
	x: number;
	y: number;
	z: number;
}
const POSE_KEYS = ['yaw', 'pitch', 'dist', 'x', 'y', 'z'] as const;

/** What limits zoom and pan right now. */
export interface CameraBounds {
	aspect: number;
	/** Layers are in view, so allow zooming out far enough to see them all. */
	layered: boolean;
	/** Top of the highest layer in world units. */
	ceiling: number;
	halfW: number;
	halfD: number;
}

export interface CameraFrame {
	view: TopoViewPreset;
	/** Degrees. */
	yaw: number;
	/** Degrees. Overrides the preset. */
	pitch?: number;
	hasLayers: boolean;
}

/** An orbit camera that eases from where it is (`now`) to where input put it (`goal`). */
export class CameraRig {
	now: Pose;
	goal: Pose;
	dragging = false;

	constructor(view: TopoViewPreset, yaw: number, pitch?: number) {
		const preset = VIEW_ANGLES[view];
		this.now = {
			yaw: yaw * DEG,
			pitch: clampPitch((pitch ?? preset.pitch) * DEG),
			dist: preset.dist,
			x: 0,
			y: preset.targetY,
			z: 0
		};
		this.goal = { ...this.now };
	}

	#maxDist(b: CameraBounds) {
		return computeMaxDist(this.goal.pitch, b.aspect, b.layered, b.ceiling, b.halfW, b.halfD);
	}

	/** Aims at a preset, leaving room for stacked layers. */
	frame({ view, yaw, pitch, hasLayers }: CameraFrame, b: CameraBounds) {
		const preset = VIEW_ANGLES[view];
		const g = this.goal;
		g.pitch = clampPitch((pitch ?? (hasLayers && view === '3d' ? 26 : preset.pitch)) * DEG);
		g.x = 0;
		g.z = 0;
		g.yaw = view === 'top' ? 0 : yaw * DEG;

		const max = this.#maxDist(b);
		let dist = preset.dist;
		g.y = preset.targetY;
		if (view === 'top') {
			g.y = 0;
			dist = max;
		} else if (hasLayers && view === 'stack') {
			g.y = b.ceiling * 0.48;
			dist = Math.max(preset.dist, 9.2 + b.ceiling * 1.15);
		} else if (hasLayers && view === '3d') {
			g.y = b.ceiling * 0.44;
			dist = Math.max(9.8, 8.2 + b.ceiling * 1.08);
		} else if (hasLayers && view === 'low') {
			g.y = b.ceiling * 0.36;
			dist = 8.6 + b.ceiling * 0.96;
		}
		g.dist = clamp(dist, MIN_DIST, Math.max(MIN_DIST, max));
	}

	/** Drag by pixels. */
	orbit(dx: number, dy: number, b: CameraBounds) {
		this.goal.yaw -= dx * 0.0075;
		this.goal.pitch = clampPitch(this.goal.pitch + dy * 0.0065);
		this.zoomTo(this.goal.dist, b);
	}

	/** Slide the target by pixels, so the ground follows the pointer. */
	pan(dx: number, dy: number, stageHeight: number, b: CameraBounds) {
		const g = this.goal;
		const scale = (g.dist * 2 * TAN_HALF_V) / Math.max(1, stageHeight);
		const right = -dx * scale;
		const forward = (dy * scale) / Math.max(0.45, Math.sin(this.now.pitch));
		const cos = Math.cos(this.now.yaw);
		const sin = Math.sin(this.now.yaw);
		g.x += right * cos - forward * sin;
		g.z -= right * sin + forward * cos;
		this.#clampPan(b);
	}

	zoomTo(dist: number, b: CameraBounds) {
		this.goal.dist = Math.max(MIN_DIST, Math.min(this.#maxDist(b), dist));
	}

	/** Zoom by a wheel delta, faster from further away. */
	wheel(deltaY: number, b: CameraBounds) {
		const step = Math.max(0.45, this.goal.dist / 6);
		this.zoomTo(this.goal.dist + deltaY * 0.009 * step, b);
	}

	#clampPan(b: CameraBounds) {
		const g = this.goal;
		const [limX, limZ] = computePanLimit(g.dist, this.#maxDist(b), b.aspect, b.halfW, b.halfD);
		g.x = clamp(g.x, -limX, limX);
		g.z = clamp(g.z, -limZ, limZ);
	}

	/** Moves `now` towards `goal`. Returns whether the camera is moving. */
	advance(dt: number, still: boolean, b: CameraBounds): boolean {
		this.goal.pitch = clampPitch(this.goal.pitch);
		this.zoomTo(this.goal.dist, b);
		this.#clampPan(b);

		let delta = 0;
		for (const k of POSE_KEYS) delta += Math.abs(this.goal[k] - this.now[k]);
		const moving = this.dragging || delta > 2e-4;
		const ease = !moving || still ? 1 : 1 - Math.exp(-9 * dt);
		for (const k of POSE_KEYS) this.now[k] += (this.goal[k] - this.now[k]) * ease;
		return moving;
	}

	/** World position of the eye. */
	position(): [number, number, number] {
		const { yaw, pitch, dist, x, y, z } = this.now;
		const cos = Math.cos(pitch);
		return [
			x + Math.sin(yaw) * cos * dist,
			y + Math.sin(pitch) * dist,
			z + Math.cos(yaw) * cos * dist
		];
	}

	/** "AZM 022° · ELV 38°" */
	readout(): string {
		const azm = ((Math.round(this.now.yaw / DEG) % 360) + 360) % 360;
		const elv = Math.round(this.now.pitch / DEG);
		return `AZM ${String(azm).padStart(3, '0')}° · ELV ${String(elv).padStart(2, '0')}°`;
	}
}
