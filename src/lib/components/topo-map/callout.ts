export interface CalloutInput {
	/** The marker on screen. */
	x: number;
	y: number;
	/** The stage. */
	stageW: number;
	stageH: number;
	/** The tooltip. */
	width: number;
	height: number;
	hasRuler: boolean;
	hasTopRight: boolean;
}

/** Places a marker's tooltip beside it, clear of the stage edges and controls, and draws the leader. */
export function placeCallout(c: CalloutInput): { x: number; y: number; path: string } {
	const rightPad = c.hasRuler ? 84 : 14;
	const fitsRight = c.x + 48 + c.width <= c.stageW - rightPad;
	const fitsLeft = c.x - 48 - c.width >= 14;
	const left = (!fitsRight && fitsLeft) || c.x > c.stageW * 0.56;
	const topPad = !left && c.hasTopRight ? 50 : 14;
	const dy = c.y < topPad + 72 ? 36 : -40;
	const maxX = Math.max(14, c.stageW - c.width - rightPad);
	const x = Math.max(14, Math.min(maxX, left ? c.x - 52 - c.width : c.x + 52));
	const y = Math.max(topPad, Math.min(c.stageH - c.height - 14, c.y + dy - c.height / 2));
	const endX = left ? x + c.width : x;
	const endY = y + c.height / 2;
	const elbowX = left ? endX + 16 : endX - 16;
	const points = [
		[c.x, c.y],
		[elbowX, endY],
		[endX, endY]
	];
	const path = points
		.map(([px, py], i) => `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`)
		.join(' ');
	return { x, y, path };
}
