import type { FieldSkin } from '../../core/theme.js';
import {
	breachEnergy,
	operationEnergy,
	pointerEnergy,
	rippleEnergy,
	type Ripple
} from './energy.js';
import { cellThreshold, frontReach, hash2 } from './spread.js';

// Pointy-top hexagon corners on a unit circle.
const CORNERS = Array.from({ length: 6 }, (_, i) => {
	const angle = (Math.PI / 3) * i - Math.PI / 2;
	return [Math.cos(angle), Math.sin(angle)] as const;
});

interface Lattice {
	cols: number;
	rows: number;
	dx: number;
	dy: number;
	/** Cell radius. */
	r: number;
	/** Vertical offset of the first row. */
	top: number;
}

function lattice(w: number, h: number, cols: number, topShare: number): Lattice {
	const dx = w / cols;
	const r = dx / Math.sqrt(3);
	const dy = r * 1.5;
	return { cols, rows: Math.ceil(h / dy) + 2, dx, dy, r, top: r * topShare };
}

function eachCell(
	{ cols, rows, dx, dy, top }: Lattice,
	visit: (x: number, y: number, col: number, row: number) => void
) {
	for (let row = -1; row <= rows; row++) {
		const offset = row % 2 === 0 ? 0 : dx * 0.5;
		for (let col = -1; col <= cols + 1; col++) visit(col * dx + offset, row * dy + top, col, row);
	}
}

function hexagon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
	CORNERS.forEach(([cx, cy], i) => {
		if (i === 0) ctx.moveTo(x + r * cx, y + r * cy);
		else ctx.lineTo(x + r * cx, y + r * cy);
	});
	ctx.closePath();
}

function fillHexagon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
	ctx.beginPath();
	hexagon(ctx, x, y, r);
	ctx.fillStyle = fill;
	ctx.fill();
}

function strokeMesh(ctx: CanvasRenderingContext2D, grid: Lattice) {
	ctx.beginPath();
	eachCell(grid, (x, y) => hexagon(ctx, x, y, grid.r));
	ctx.stroke();
}

function scanlines(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number) {
	ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
	for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
}

const spreadLattice = (w: number, h: number) =>
	lattice(w, h, Math.max(26, Math.min(64, Math.round(w / 10))), 0);

/** Thresholds of the visible cells, in the order the front takes them. */
export function spreadThresholds(w: number, h: number): Float32Array {
	const values: number[] = [];
	eachCell(spreadLattice(w, h), (x, y) => {
		if (x >= 0 && y >= 0 && x <= w && y <= h) values.push(cellThreshold(x / w, y / h));
	});
	return Float32Array.from(values).sort();
}

/** A dense neutral mesh, and the share of it that the front has taken. */
export function drawSpread(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	share: number,
	thresholds: Float32Array,
	skin: FieldSkin
) {
	ctx.fillStyle = skin.spreadBg;
	ctx.fillRect(0, 0, w, h);
	const grid = spreadLattice(w, h);
	const reach = frontReach(thresholds, share);
	eachCell(grid, (x, y, col, row) => {
		const e = reach - cellThreshold(x / w, y / h);
		if (e <= 0) return;
		// Each cell flickers on its own beat, so the body boils without blinking.
		const boil = Math.floor(t * 9 + hash2(col + 99, row + 7) * 5) % 7 === 0;
		const heat = e > 0.22 && !boil ? 0 : e > 0.08 ? 1 : 2;
		fillHexagon(ctx, x, y, grid.r * 0.9, skin.breach[heat]);
	});
	ctx.lineWidth = 1;
	ctx.strokeStyle = skin.spreadWire;
	strokeMesh(ctx, grid);
	scanlines(ctx, w, h, skin.grille[1]);
}

function verticalGradient(
	ctx: CanvasRenderingContext2D,
	h: number,
	colors: readonly string[],
	stops: readonly number[]
) {
	const gradient = ctx.createLinearGradient(0, 0, 0, h);
	colors.forEach((color, i) => gradient.addColorStop(stops[i], color));
	return gradient;
}

function bloom(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	[cx, cy, inner, outer]: readonly [number, number, number, number],
	[rgb, alpha]: readonly [string, number]
) {
	const x = w * cx;
	const y = h * cy;
	const gradient = ctx.createRadialGradient(x, y, inner, x, y, w * outer);
	gradient.addColorStop(0, `rgba(${rgb}, ${alpha})`);
	gradient.addColorStop(1, `rgba(${rgb}, 0)`);
	ctx.save();
	ctx.globalCompositeOperation = 'lighter';
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, w, h);
	ctx.restore();
}

function rulers(ctx: CanvasRenderingContext2D, w: number, h: number) {
	const left = Math.round(w * 0.026) + 0.5;
	const right = Math.round(w * 0.974) - 0.5;
	ctx.beginPath();
	for (const [x, direction] of [
		[left, 1],
		[right, -1]
	]) {
		ctx.moveTo(x, 0);
		ctx.lineTo(x, h);
		for (let y = 6, i = 0; y < h - 4; y += 9, i++) {
			ctx.moveTo(x, y);
			ctx.lineTo(x + direction * (i % 5 === 0 ? 9 : 4.5), y);
		}
	}
	ctx.stroke();
}

export interface FieldState {
	mode: 'operation' | 'breach';
	intensity: number;
	pointer: { x: number; y: number } | null;
	ripples: Ripple[];
}

/** The steady field: a glowing body behind a wire mesh, between two rulers. */
export function drawField(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	now: number,
	t: number,
	{ mode, intensity, pointer, ripples }: FieldState,
	skin: FieldSkin
) {
	const breach = mode === 'breach';
	const strength = Math.max(0.15, Math.min(1, intensity / 100));
	const energy = breach ? breachEnergy : operationEnergy;
	const fills = breach ? skin.breach : skin.operation;
	const [hot, warm] = breach ? [0.52, 0.28] : [0.68, 0.36];
	const grid = lattice(w, h, Math.max(14, Math.min(24, Math.round(w / 20))), 0.4);

	ctx.fillStyle = verticalGradient(ctx, h, skin.bg, [0, 0.42, 1]);
	ctx.fillRect(0, 0, w, h);

	eachCell(grid, (x, y) => {
		const nx = x / w;
		const ny = y / h;
		let e = energy(nx, ny, t, strength);
		if (pointer) {
			e = Math.max(e, pointerEnergy(nx, ny, pointer.x, pointer.y, breach ? 0.95 : 0.72));
		}
		for (const ripple of ripples) e = Math.max(e, rippleEnergy(nx, ny, ripple, now));
		if (e > 0.08) {
			fillHexagon(ctx, x, y, grid.r * 0.92, fills[e > hot ? 0 : e > warm ? 1 : 2]);
		}
	});

	if (breach) bloom(ctx, w, h, [0.44, 0.49, 8, 0.38], skin.bloomBreach);
	else bloom(ctx, w, h, [0.5, 0.43, 4, 0.24], skin.bloomOperation);

	ctx.strokeStyle = verticalGradient(ctx, h, skin.wire, [0, 0.32, 0.68, 1]);
	ctx.lineWidth = skin.wireWidth;
	ctx.globalAlpha = skin.wireAlpha;
	strokeMesh(ctx, grid);
	ctx.lineWidth = skin.rulerWidth;
	ctx.globalAlpha = skin.rulerAlpha;
	rulers(ctx, w, h);
	ctx.globalAlpha = 1;

	ctx.fillStyle = `rgba(0, 0, 0, ${skin.grille[0]})`;
	for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1, h);
	scanlines(ctx, w, h, skin.grille[1]);
}
