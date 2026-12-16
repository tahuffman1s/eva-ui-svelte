/** viewBox: a regular flat-top hexagon 200 wide, sqrt(3) * 100 tall. */
export const HEX_W = 200;
export const HEX_H = 100 * Math.sqrt(3);

/** 160 px of grey fractal noise, tiled. Shared by every tile. */
export const GRAIN_URL =
	'data:image/svg+xml,' +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n" x="0" y="0"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1"/><feComponentTransfer><feFuncR type="linear" slope="2.4" intercept="-0.7"/><feFuncG type="linear" slope="2.4" intercept="-0.7"/><feFuncB type="linear" slope="2.4" intercept="-0.7"/></feComponentTransfer></filter><rect width="160" height="160" filter="url(#n)"/></svg>`
	);

export const r1 = (n: number) => Math.round(n * 10) / 10;
export const HEX = [
	[50, 0],
	[150, 0],
	[200, HEX_H / 2],
	[150, HEX_H],
	[50, HEX_H],
	[0, HEX_H / 2]
]
	.map(([x, y]) => `${r1(x)},${r1(y)}`)
	.join(' ');
// ▲ from 10% to 38% of the height, ▼ from 62% to 90%, both 30% of the width
export const UP = `100,${r1(HEX_H * 0.1)} 130,${r1(HEX_H * 0.38)} 70,${r1(HEX_H * 0.38)}`;
export const DOWN = `70,${r1(HEX_H * 0.62)} 130,${r1(HEX_H * 0.62)} 100,${r1(HEX_H * 0.9)}`;

/** Grain amount from the prop: true is 0.26, false none, a number clamps to 0..1. */
export const grainAmount = (grain: boolean | number) =>
	grain === true ? 0.26 : grain === false ? 0 : Math.max(0, Math.min(1, grain));
