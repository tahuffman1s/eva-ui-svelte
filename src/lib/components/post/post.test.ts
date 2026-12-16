import { expect, test, vi } from 'vitest';
import { startsOff } from './controls.js';
import { mountPost } from './mount.js';
import { canvasPreShader } from './shaders/canvas-prefilter.js';
import { combineShader } from './shaders/combine.js';
import { downShader } from './shaders/down.js';
import { lightShader } from './shaders/light.js';
import { prefilterShader } from './shaders/prefilter.js';

test('startsOff reads the post query', () => {
	expect(startsOff('?post=0')).toBe(true);
	expect(startsOff('?theme=mono&post=off')).toBe(true);
	expect(startsOff('?post=1')).toBe(false);
	expect(startsOff('')).toBe(false);
});

test('without WebGPU it reports once and adds nothing', () => {
	vi.stubGlobal('navigator', {});
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	const layer = { append: vi.fn() } as unknown as HTMLElement;
	const onFail = vi.fn();
	mountPost(layer, 'modern', onFail).stop();
	mountPost(layer, 'mono', onFail).stop();
	expect(onFail).toHaveBeenCalledTimes(2);
	expect(warn).toHaveBeenCalledOnce();
	expect(layer.append).not.toHaveBeenCalled();
	vi.unstubAllGlobals();
});

test('shaders are plain WGSL with the entry points the engine names', () => {
	for (const shader of [canvasPreShader, combineShader, downShader, lightShader, prefilterShader]) {
		expect(shader).toContain('@fragment fn fs_main(');
		expect(shader).not.toMatch(/^\s*(import|export)\b/m);
	}
	expect(canvasPreShader).toContain('@vertex fn vs_main(');
});
