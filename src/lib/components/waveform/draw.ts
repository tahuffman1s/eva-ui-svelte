import type { HarmonicsSkin } from '../../core/theme.js';
import { axisTicks, phaseDrift, plotArea, TUBE_DEPTH, waveAngle } from './wave.js';

export interface WaveformPicture {
	phase: number;
	tolerance: number;
	reference: boolean;
	amplitude: number;
	cycles: number;
	axis: boolean;
	grid: boolean;
	rails: boolean;
	tickMin: number;
	tickMax: number;
	tickStep: number;
	tickFormat: (n: number) => string;
}

const STEPS = 96;

interface Tube {
	offset: number;
	/** Colour at a depth from 0 (front) to 1 (back). */
	color: (depth: number) => string;
	width: number;
	strands: number;
	/** Draw a ring every this many steps. */
	ringEvery?: number;
}

export function drawWaveform(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	p: WaveformPicture,
	skin: HarmonicsSkin
) {
	const area = plotArea(h, p.rails, p.axis, p.amplitude);
	ctx.clearRect(0, 0, w, h);
	if (skin.bg !== 'transparent') {
		ctx.fillStyle = skin.bg;
		ctx.fillRect(0, 0, w, h);
	}

	if (p.grid) {
		ctx.strokeStyle = skin.cross;
		ctx.lineWidth = skin.crossWidth;
		ctx.beginPath();
		for (let column = 1; column <= 4; column++) {
			const x = (w * column) / 5;
			for (const y of [area.top + 20, area.middle, area.bottom - 20]) {
				ctx.moveTo(x - 6, y);
				ctx.lineTo(x + 6, y);
				ctx.moveTo(x, y - 6);
				ctx.lineTo(x, y + 6);
			}
		}
		ctx.stroke();
	}

	const height = (u: number, offset: number) =>
		area.middle + Math.sin(waveAngle(u, t, p.cycles, offset)) * area.amplitude;

	function tube({ offset, color, width, strands, ringEvery }: Tube) {
		ctx.lineWidth = width * skin.strand;
		for (let strand = 0; strand < strands; strand++) {
			const depth = strand / (strands - 1);
			ctx.beginPath();
			for (let i = 0; i <= STEPS; i++) {
				const u = i / STEPS;
				const y = height(u, offset + depth * TUBE_DEPTH);
				if (i === 0) ctx.moveTo(0, y);
				else ctx.lineTo(u * w, y);
			}
			ctx.strokeStyle = color(depth);
			ctx.stroke();
		}
		if (!ringEvery) return;
		ctx.lineWidth = 1;
		ctx.strokeStyle = color(0.5);
		for (let i = 0; i <= STEPS; i += ringEvery) {
			const u = i / STEPS;
			const near = height(u, offset);
			const far = height(u, offset + TUBE_DEPTH);
			const radius = Math.max(3, Math.abs(far - near) / 2);
			ctx.beginPath();
			ctx.ellipse(u * w, (near + far) / 2, 6, radius, 0, 0, Math.PI * 2);
			ctx.stroke();
		}
	}

	const drift = p.reference ? 0 : phaseDrift(p.phase);
	tube({ offset: 1.9 + drift * 0.7, color: () => skin.back, width: 1.6, strands: 5 });
	if (p.reference) {
		const color = (depth: number) => skin.dummy[depth < 0.5 ? 0 : 1];
		tube({ offset: 0, color, width: 1.5, strands: 10, ringEvery: 6 });
	} else {
		const color = (depth: number) => skin.main[depth < 0.35 ? 0 : depth < 0.7 ? 1 : 2];
		const trim = skin.trim[Math.abs(p.phase) > p.tolerance ? 1 : 0];
		tube({ offset: 0, color, width: 1.5, strands: 11, ringEvery: 5 });
		tube({ offset: drift + 0.35, color: () => trim, width: 1.3, strands: 6 });
	}

	if (p.rails) {
		ctx.fillStyle = skin.rail;
		ctx.fillRect(0, area.top - 2, w, skin.railHeight);
		ctx.fillRect(0, area.bottom - 1, w, skin.railHeight);
	}

	if (p.axis) {
		ctx.fillStyle = skin.scale;
		ctx.strokeStyle = skin.scale;
		ctx.font = skin.font;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'top';
		for (const { value, at } of axisTicks(p.tickMin, p.tickMax, p.tickStep)) {
			const x = w * at;
			ctx.lineWidth = value === 0 ? 2 : 1.2;
			ctx.beginPath();
			ctx.moveTo(x, area.bottom + 2);
			ctx.lineTo(x, area.bottom + (value === 0 ? 10 : 6));
			ctx.stroke();
			ctx.fillText(p.tickFormat(value), x, area.bottom + 11);
		}
	}
}
