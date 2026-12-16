import { layoutClusters } from './clusters.js';
import type { Corner, Layout, Placed } from './geometry.js';
import type { EvaSystemMapData, SystemMapLayout } from './types.js';

export function resolveLayout(data: EvaSystemMapData): Exclude<SystemMapLayout, 'auto'> {
	if (data.layout && data.layout !== 'auto') return data.layout;
	const outer = data.nodes.filter((n) => n.id !== data.center);
	if (outer.length === 3 && outer.every((n) => !n.group)) return 'triad';
	if (outer.some((n) => n.group)) return 'clusters';
	return 'ring';
}

export function layoutTriad(data: EvaSystemMapData, compact: boolean): Layout {
	const W = 720;
	const H = compact ? 244 : 400;
	const outer = data.nodes.filter((n) => n.id !== data.center).slice(0, 3);
	const core = data.nodes.find((n) => n.id === data.center);
	const cx = W / 2;
	const coreY = H * (compact ? 0.585 : 0.565);
	const lowY = H * (compact ? 0.775 : 0.76);
	const lowH = H * (compact ? 0.38 : 0.34);
	const topH = H * (compact ? 0.41 : 0.37);
	const topY = H * (compact ? 0.235 : 0.245);
	const slabW = W * 0.28;
	const lowX = W * 0.205;
	const fs = compact ? 20 : 24;
	const slots: {
		x: number;
		y: number;
		w: number;
		h: number;
		cuts: Corner[];
		side: 'left' | 'right';
	}[] = [
		{ x: W - lowX, y: lowY, w: slabW, h: lowH, cuts: ['tl'], side: 'right' },
		{ x: cx, y: topY, w: W * 0.33, h: topH, cuts: ['bl', 'br'], side: 'right' },
		{ x: lowX, y: lowY, w: slabW, h: lowH, cuts: ['tr'], side: 'left' }
	];
	const placed: Placed[] = outer.map((node, i) => {
		const s = slots[i];
		return {
			node,
			status: node.status ?? 'ok',
			x: s.x,
			y: s.y,
			w: s.w,
			h: s.h,
			cuts: s.cuts,
			cut: Math.min(s.w, s.h) * 0.42,
			core: false,
			fs,
			verdictSide: s.side
		};
	});
	if (core) {
		placed.push({
			node: core,
			status: core.status ?? 'ok',
			x: cx,
			y: coreY,
			w: W * 0.17,
			h: compact ? 30 : 38,
			cuts: [],
			cut: 0,
			core: true,
			fs: compact ? 17 : 21
		});
	}
	return {
		kind: 'triad',
		vb: { x: 0, y: 0, w: W, h: H },
		placed,
		frames: [],
		bar: compact ? 3.6 : 4.2,
		file: {
			x: 14,
			y: compact ? 20 : 24,
			fs: compact ? 10.5 : 11.5,
			max: compact ? 4 : 6,
			width: W * 0.32
		},
		title: { x: W - 14, y: compact ? 36 : 50, fs: compact ? 30 : 42 }
	};
}

export function layoutMap(data: EvaSystemMapData, compact: boolean): Layout {
	const kind = resolveLayout(data);
	return kind === 'triad' ? layoutTriad(data, compact) : layoutClusters(data, compact, kind);
}
