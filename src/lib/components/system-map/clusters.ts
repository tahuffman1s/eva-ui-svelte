import { boxOf, facing, overlaps, unionBox } from './geometry.js';
import type { Box, Frame, Layout, Placed, Pt } from './geometry.js';
import type { EvaSystemMapData, SystemMapNode } from './types.js';

function slabSize(count: number) {
	if (count <= 12) return { w: 96, h: 40, fs: 13 };
	if (count <= 24) return { w: 84, h: 34, fs: 12 };
	return { w: 74, h: 30, fs: 11 };
}

/** place members round a hub on an ellipse, on an arc that opens away from `away` (radians) */
function ring(
	hub: Pt & { w: number; h: number },
	count: number,
	size: { w: number; h: number },
	around: number,
	span: number
): Pt[] {
	if (count === 0) return [];
	const angles = (r: number) =>
		Array.from({ length: count }, (_, i) =>
			count === 1
				? around
				: around - span / 2 + (span * i) / (span >= Math.PI * 1.99 ? count : count - 1)
		).map((a) => ({ x: hub.x + Math.cos(a) * r * 1.35, y: hub.y + Math.sin(a) * r * 0.78 }));
	const hubBox = boxOf(hub, 10);
	for (let r = Math.max(hub.h, size.h) + 20; r < 900; r += 4) {
		const pts = angles(r);
		const boxes = pts.map((p) => boxOf({ ...p, ...size }, 6));
		let ok = boxes.every((b) => !overlaps(b, hubBox));
		for (let i = 0; ok && i < boxes.length; i++)
			for (let j = i + 1; ok && j < boxes.length; j++) if (overlaps(boxes[i], boxes[j])) ok = false;
		if (ok) return pts;
	}
	return angles(900);
}

export function layoutClusters(
	data: EvaSystemMapData,
	compact: boolean,
	mode: 'clusters' | 'ring'
): Layout {
	const core = data.nodes.find((n) => n.id === data.center);
	const outer = data.nodes.filter((n) => n.id !== data.center);
	const size = slabSize(outer.length);
	const hubSize = { w: Math.round(size.w * 1.22), h: Math.round(size.h * 1.22) };
	const coreBox = core
		? { x: 0, y: 0, w: Math.max(150, core.label.length * 13 + 40), h: 44 }
		: null;
	const placed: Placed[] = [];
	const frames: Frame[] = [];

	const mk = (
		node: SystemMapNode,
		p: Pt,
		s: { w: number; h: number },
		fs: number,
		toward: Pt
	): Placed => ({
		node,
		status: node.status ?? 'ok',
		x: p.x,
		y: p.y,
		w: s.w,
		h: s.h,
		cuts: facing(toward.x - p.x, toward.y - p.y),
		cut: Math.min(s.w, s.h) * 0.4,
		core: false,
		fs
	});

	if (mode === 'ring') {
		const centre = { x: 0, y: 0, w: coreBox?.w ?? 20, h: coreBox?.h ?? 20 };
		const pts = ring(centre, outer.length, size, -Math.PI / 2, Math.PI * 2);
		outer.forEach((n, i) => placed.push(mk(n, pts[i], size, size.fs, { x: 0, y: 0 })));
	} else {
		// groups in declared order, then any undeclared, then the ungrouped as one
		const ids: string[] = [];
		for (const g of data.groups ?? []) ids.push(g.id);
		for (const n of outer) if (n.group && !ids.includes(n.group)) ids.push(n.group);
		const UNGROUPED = '\u0000';
		if (outer.some((n) => !n.group)) ids.push(UNGROUPED);
		const G = ids.length;
		const start = -Math.PI / 2 + (G % 2 === 0 ? Math.PI / G : 0);

		type Built = {
			id: string;
			dir: number;
			items: { node: SystemMapNode; p: Pt; hub: boolean }[];
			box: Box;
		};
		const built: Built[] = ids.map((gid, gi) => {
			const members = outer.filter((n) => (gid === UNGROUPED ? !n.group : n.group === gid));
			const hubNode = gid === UNGROUPED ? undefined : (members.find((n) => n.hub) ?? members[0]);
			const rest = members.filter((n) => n !== hubNode);
			const dir = G === 1 && !core ? -Math.PI / 2 : start + (gi * Math.PI * 2) / G;
			const hubP = { x: 0, y: 0, w: hubNode ? hubSize.w : 8, h: hubNode ? hubSize.h : 8 };
			const span =
				G === 1 && !core
					? Math.PI * 2
					: Math.min(Math.PI * 1.6, Math.max(0, rest.length - 1) * 0.62);
			const pts = ring(hubP, rest.length, size, dir, span);
			const items = [
				...(hubNode ? [{ node: hubNode, p: { x: 0, y: 0 }, hub: true }] : []),
				...rest.map((node, i) => ({ node, p: pts[i], hub: false }))
			];
			const box = unionBox(items.map((it) => boxOf({ ...it.p, ...(it.hub ? hubSize : size) }, 10)));
			return { id: gid, dir, items, box };
		});

		// push the groups out from the centre until nothing overlaps
		const shifted = (b: Built, d: number) => {
			const ox = Math.cos(b.dir) * d * 1.45;
			const oy = Math.sin(b.dir) * d;
			return {
				ox,
				oy,
				box: { l: b.box.l + ox, r: b.box.r + ox, t: b.box.t + oy, b: b.box.b + oy }
			};
		};
		const coreHit = coreBox ? boxOf(coreBox, 26) : null;
		let d = G === 1 && !core ? 0 : 40;
		for (; d < 2000; d += 6) {
			const bs = built.map((b) => shifted(b, d).box);
			const pad = (x: Box): Box => ({ l: x.l - 14, t: x.t - 22, r: x.r + 14, b: x.b + 14 });
			let ok = !coreHit || bs.every((b) => !overlaps(pad(b), coreHit));
			for (let i = 0; ok && i < bs.length; i++)
				for (let j = i + 1; ok && j < bs.length; j++)
					if (overlaps(pad(bs[i]), pad(bs[j]))) ok = false;
			if (ok) break;
		}
		for (const b of built) {
			const { ox, oy, box } = shifted(b, d);
			const hubAt = { x: ox, y: oy };
			for (const it of b.items) {
				const p = { x: it.p.x + ox, y: it.p.y + oy };
				placed.push(
					it.hub
						? mk(
								it.node,
								p,
								hubSize,
								size.fs + 1,
								coreBox ? { x: 0, y: 0 } : { x: p.x, y: p.y + 1 }
							)
						: mk(it.node, p, size, size.fs, hubAt)
				);
			}
			const g = data.groups?.find((x) => x.id === b.id);
			if (b.id !== UNGROUPED)
				frames.push({
					id: b.id,
					label: g ? (g.code ? `${g.label} · ${g.code}` : g.label) : b.id.toUpperCase(),
					x: box.l,
					y: box.t,
					w: box.r - box.l,
					h: box.b - box.t,
					right: (box.l + box.r) / 2 > 1
				});
		}
	}

	if (core && coreBox) {
		placed.push({
			node: core,
			status: core.status ?? 'ok',
			...coreBox,
			cuts: [],
			cut: 0,
			core: true,
			fs: 20
		});
	}

	// frame the drawing; a header band above it holds the file block and title
	const all = unionBox([
		...placed.map((p) => boxOf(p, 4)),
		...frames.map((f) => ({ l: f.x, t: f.y - 16, r: f.x + f.w, b: f.y + f.h }))
	]);
	// the file block: a code line and up to `max` lines under it
	const fileMax = compact ? 3 : 5;
	const header = Math.round(11.5 * 1.45 + fileMax * 11.5 * 1.22 + 18);
	const pad = 18;
	const vb = {
		x: all.l - pad,
		y: all.t - pad - header,
		w: all.r - all.l + pad * 2,
		h: all.b - all.t + pad * 2 + header
	};
	if (vb.w < 640) {
		vb.x -= (640 - vb.w) / 2;
		vb.w = 640;
	}
	return {
		kind: mode,
		vb,
		placed,
		frames,
		bar: 2.2,
		file: { x: vb.x + 14, y: vb.y + 22, fs: 11.5, max: fileMax, width: vb.w * 0.5 },
		title: { x: vb.x + vb.w - 14, y: vb.y + (compact ? 44 : 52), fs: compact ? 30 : 38 }
	};
}
