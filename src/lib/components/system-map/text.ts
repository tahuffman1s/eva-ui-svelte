import type { SystemMapNode, SystemMapPlate, SystemMapStatus, SystemMapVerdict } from './types.js';

export const STATUS_WORD: Record<SystemMapStatus, string> = {
	ok: 'NOMINAL',
	warn: 'DEGRADED',
	fail: 'FAILED',
	offline: 'OFFLINE',
	idle: 'STANDBY'
};
export const VERDICT_JP: Record<SystemMapVerdict, string> = {
	approve: '可決',
	reject: '否決',
	pending: '審議'
};
export const VERDICT_EN: Record<SystemMapVerdict, string> = {
	approve: 'APPROVE',
	reject: 'REJECT',
	pending: 'PENDING'
};

export const nameOf = (n: SystemMapNode) => (n.code ? `${n.label}·${n.code}` : n.label);
export const fit = (s: string, width: number, fs: number, k = 0.5) => {
	const max = Math.max(3, Math.floor(width / (fs * k)));
	return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};

/** What a screen reader hears for a slab: the printed text first, so the name matches what is seen. */
export function describeNode(n: SystemMapNode): string {
	return [
		nameOf(n),
		n.value,
		STATUS_WORD[n.status ?? 'ok'].toLowerCase(),
		n.verdict && VERDICT_EN[n.verdict].toLowerCase()
	]
		.filter(Boolean)
		.join(', ');
}

/** Lines of the corner file block: the selected node, or the plate when nothing is selected. */
export function fileLines(node: SystemMapNode | undefined, plate: SystemMapPlate | undefined) {
	const lines: { text: string; strong?: boolean }[] = [];
	if (node) {
		lines.push({ text: `NODE : ${nameOf(node)}`, strong: true });
		if (node.kind) lines.push({ text: `KIND : ${node.kind.toUpperCase()}` });
		lines.push({ text: `STATUS : ${STATUS_WORD[node.status ?? 'ok']}` });
		if (node.verdict) lines.push({ text: `VERDICT : ${VERDICT_EN[node.verdict]}` });
		if (node.value) lines.push({ text: `VALUE : ${node.value}` });
		for (const text of node.meta ?? []) lines.push({ text });
	} else {
		if (plate?.code) lines.push({ text: `CODE : ${plate.code}`, strong: true });
		for (const text of plate?.lines ?? []) lines.push({ text });
	}
	return lines;
}
