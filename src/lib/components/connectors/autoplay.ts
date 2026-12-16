import { CONNECTORS_ORDER } from './geometry.js';

const ORDER_INDEX = new Map(CONNECTORS_ORDER.map((id, index) => [id, index]));

export const inWallOrder = (ids: readonly string[]) =>
	[...ids].sort((a, b) => (ORDER_INDEX.get(a) ?? 0) - (ORDER_INDEX.get(b) ?? 0));

/**
 * The ids seated at step `tick` of the loop: rest seated, sever from the left,
 * rest severed, seat from the left. `rest` and `dark` are the rests in steps.
 */
export function autoplayFrame(
	ids: readonly string[],
	tick: number,
	rest: number,
	dark: number
): string[] {
	const n = ids.length;
	const at = tick % (rest + n + dark + n);
	if (at < rest) return [...ids];
	if (at < rest + n) return ids.slice(at - rest + 1);
	if (at < rest + n + dark) return [];
	return ids.slice(0, at - rest - n - dark + 1);
}
