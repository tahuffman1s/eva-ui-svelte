import { band, colOf, L, P, pad, R, T, VIEW_H } from './geometry.js';

export type Trace = { d: string; tone?: 'red' };
export type Label = {
	x: number;
	y: number;
	text: string;
	kind: 'code' | 'num' | 'note' | 'cap' | 'vert';
	align?: 'r' | 'c';
	/** captions that belong to the red absolute lines */
	absolute?: true;
};

function buildWiring() {
	const traces: Trace[] = [];
	const nodes: [number, number][] = [];
	const labels: Label[] = [];
	const b = colOf('b');
	const c = colOf('c');
	const d = colOf('d');
	const e = colOf('e');
	const h = colOf('h');
	const i_ = colOf('i');
	const j = colOf('j');
	const k = colOf('k');

	// a vertical run behind each tall column, seen in the gaps between bars
	for (const col of [b, c, h, j]) {
		traces.push({ d: `M${col.x + L * 0.82} -10 V${VIEW_H + 10}` });
	}

	// column b: big row numbers on a rule, a code over each tab
	for (let i = 0; i < b.n; i++) {
		const low = band(b, i) + R + T; // bottom of the left end
		traces.push({ d: `M${b.x - 58} ${low - 1} H${b.x}` });
		labels.push({ x: b.x - 6, y: low - 14, text: String(61 + i), kind: 'num', align: 'r' });
		labels.push({ x: b.x - 3, y: band(b, i) + R - 4, text: b.code(i), kind: 'code', align: 'r' });
	}

	// b to c: a bus with a diagonal crossover
	traces.push({ d: `M${b.x + L} ${band(b, 1) + 8} L${c.x - 4} ${band(c, 0) + R + 4}` });
	traces.push({ d: `M${b.x + L} ${band(b, 2) + 8} L${c.x - 4} ${band(c, 1) + R + 4}` });
	labels.push({ x: 214, y: band(b, 1) + 30, text: 'KGTC01001', kind: 'note', align: 'c' });

	// column c: codes left of each tab
	for (let i = 0; i < c.n; i++) {
		if (i === c.plateAt || i === c.plateAt! + 1) continue;
		labels.push({ x: c.x - 4, y: band(c, i) + R + 6, text: c.code(i), kind: 'code', align: 'r' });
	}
	// the border line's red feeder: out of the plate's low end, left and down
	const pl = band(c, c.plateAt!);
	traces.push({
		d: `M${c.x - 16} ${pl + R + 14} H${c.x - 42} V${pl + R + 26} H${c.x - 30} V${VIEW_H + 10}`,
		tone: 'red'
	});
	traces.push({ d: `M${c.x - 30} ${pl + R + 14} V${pl + R + 4}`, tone: 'red' });
	labels.push({ x: c.x + 4, y: pl + P + R + 10, text: 'ABSOLUTE-L', kind: 'cap', absolute: true });
	// two red leads from the plate's high end up to the top edge
	traces.push({ d: `M${c.x + L + 6} ${pl + 12} H${c.x + L + 16} V-10`, tone: 'red' });
	traces.push({ d: `M${c.x + L + 6} ${pl + 20} H${c.x + L + 30} V-10`, tone: 'red' });
	labels.push({ x: c.x + L + 9, y: pl - 74, text: 'ABSOLUTE-LINE', kind: 'vert', absolute: true });
	labels.push({ x: c.x + L + 23, y: pl - 74, text: 'ABSOLUTE-LINE', kind: 'vert', absolute: true });

	// the C bus between c and the d/e chevrons, with a tick to every row
	const cBus = 344;
	traces.push({ d: `M${cBus} ${band(d, 0) + 6} V${band(d, d.n - 1) + 40}` });
	for (let i = 0; i < d.n; i++) {
		const y = band(d, i) + 8;
		traces.push({ d: `M${cBus} ${y} H${d.x}` });
		nodes.push([cBus, y]);
	}
	labels.push({ x: cBus + 4, y: band(d, d.n - 1) + 58, text: 'ATCK01100', kind: 'note' });

	// flat bank at the foot of the d/e chevrons, wired in from both sides
	const f = colOf('f');
	const g = colOf('g');
	for (let r = 0; r < 2; r++) {
		const y = band(f, r) + T / 2;
		traces.push({ d: `M${cBus} ${y} H${f.x}` });
		traces.push({ d: `M${f.x + L} ${y} H${g.x}` });
		traces.push({ d: `M${g.x + L} ${y} H${g.x + L + 18} V${y + 30 - r * 15} H${h.x - 60}` });
		nodes.push([g.x + L + 18, y]);
	}
	traces.push({ d: `M${cBus} ${band(d, d.n - 1) + 40} V${band(f, 1) + T / 2}` });
	labels.push({ x: f.x + 6, y: band(f, 1) + T + 22, text: 'GTGA0110101', kind: 'note' });

	// address column with its bus and binary readout, ticking into h
	const aBus = 590;
	traces.push({ d: `M${aBus} ${band(h, 0) + R + 6} V${VIEW_H + 10}` });
	for (let i = 0; i < 8; i++) {
		const y = band(h, i) + R + 8;
		traces.push({ d: `M${aBus} ${y} H${h.x}` });
		labels.push({ x: aBus - 6, y, text: `K${pad(131 + i, 4)}`, kind: 'code', align: 'r' });
		labels.push({
			x: aBus + 6,
			y: y - 10,
			text: (9 + i).toString(2).padStart(5, '0'),
			kind: 'note'
		});
	}
	// e's right ends into the address bus, with a bracket over three rows
	for (let i = 0; i < e.n; i += 2) {
		const y = band(e, i) + 8;
		traces.push({ d: `M${e.x + L} ${y} H${e.x + L + 18} V${y + 10} H${aBus - 46}` });
	}
	const br = band(h, 8) + R + 8;
	traces.push({
		d: `M${aBus} ${br} H${aBus + 22} M${aBus + 22} ${br - 20} V${br + 40} M${aBus + 22} ${br - 20} H${h.x} M${aBus + 22} ${br + 40} H${h.x}`
	});
	nodes.push([aBus, br], [aBus, band(h, 0) + R + 8]);

	// vertex codes between h and i
	for (let i = 0; i < i_.n; i++) {
		labels.push({
			x: (h.x + L + i_.x) / 2,
			y: band(h, i) + 8,
			text: h.code(i),
			kind: 'code',
			align: 'c'
		});
	}
	labels.push({ x: i_.x + 10, y: band(i_, i_.n - 1) + 72, text: 'GTGC0100 1010', kind: 'note' });
	traces.push({ d: `M${h.x + L} ${band(h, 8) + 10} H${i_.x + L + 6} V${band(i_, i_.n - 1) + 56}` });
	labels.push({ x: i_.x + 30, y: band(i_, i_.n - 1) + 100, text: 'KTA', kind: 'code' });
	labels.push({ x: i_.x + 30, y: band(i_, i_.n - 1) + 116, text: '01011', kind: 'code' });
	traces.push({
		d: `M${i_.x + 22} ${band(i_, i_.n - 1) + 92} V${band(i_, i_.n - 1) + 126} H${i_.x + 4}`
	});

	// G codes on their own bus beside the hostile bank
	const gBus = 878;
	traces.push({ d: `M${gBus} -10 V${VIEW_H + 10}` });
	for (let i = 0; i < j.n; i++) {
		const y = band(j, i) + 9;
		traces.push({ d: `M${gBus} ${y} H${j.x}` });
		if (i > 0 && i < j.n - 1)
			labels.push({ x: gBus - 5, y, text: j.code(i), kind: 'code', align: 'r' });
	}
	// i's right ends step down into the G bus
	for (let r = 0; r < i_.n; r += 3) {
		const y = band(i_, r) + R + 10;
		traces.push({ d: `M${i_.x + L} ${y} H${i_.x + L + 8} V${y + 14} H${gBus}` });
		nodes.push([gBus, y + 14]);
	}
	// the far edge: a return bus off the hostile bank
	traces.push({ d: `M${k.x + L + 2} ${band(k, 1)} V${band(k, 10)} H${k.x + L - 40}` });

	return { traces, nodes, labels };
}

export const WIRING = buildWiring();
