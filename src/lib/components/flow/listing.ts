/** mulberry32: small, fast, deterministic. */
export function evaFlowRng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const OPS = [
	'mov.l',
	'mov.w',
	'ldq',
	'stq',
	'add',
	'sub',
	'cmp/eq',
	'cmp/hs',
	'bf',
	'bt',
	'jsr',
	'rts',
	'lds',
	'sts.l',
	'shll2',
	'and',
	'or',
	'xor',
	'tst',
	'nop',
	'bra',
	'mova',
	'extu.b',
	'dt',
	'trapa'
];
const REGS = [
	'r0',
	'r1',
	'r2',
	'r3',
	'r4',
	'r5',
	'r6',
	'r7',
	'r8',
	'r12',
	'r14',
	'r15',
	'pr',
	'gbr',
	'mach'
];
const SYMS = [
	'kq_vect',
	'dmactl',
	'sync_tab',
	'rdbuf',
	'irq_mask',
	'kst_hdr',
	'lp_cnt',
	'vbr_base',
	'frm_ofs',
	'kio_req',
	'sem_wait',
	'blk_tbl',
	'trc_ptr',
	'cfg_word',
	'page_lo'
];

function listingLine(rng: () => number): string {
	const r = rng();
	const pick = <T>(xs: readonly T[]) => xs[Math.floor(rng() * xs.length)];
	if (r < 0.08) return '';
	if (r < 0.16) return `${pick(SYMS)}:`;
	if (r < 0.26)
		return `  .data.l ${pick(SYMS)}, ${Math.floor(rng() * 0xffff)
			.toString(16)
			.padStart(4, '0')}`;
	if (r < 0.34)
		return `  ; ${pick(SYMS)} ${pick(['chk', 'save', 'init', 'wait', 'flush'])} ${Math.floor(rng() * 99)}`;
	const op = pick(OPS);
	const a =
		rng() < 0.3
			? `#${Math.floor(rng() * 64)}`
			: rng() < 0.5
				? `@(${Math.floor(rng() * 32) * 4},${pick(REGS)})`
				: pick(REGS);
	const b = rng() < 0.15 ? `${pick(SYMS)}` : pick(REGS);
	const tail = rng() < 0.22 ? `   ${pick(SYMS)}` : '';
	return `  ${op.padEnd(7, ' ')}${a},${b}${tail}`;
}

/** Generated pseudo-assembly: the same seed gives the same lines. */
export function makeListing(seed: number, count: number): string[] {
	const rng = evaFlowRng(seed);
	return Array.from({ length: count }, () => listingLine(rng));
}
