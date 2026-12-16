import type { PostHandle, PostMode } from './engine.js';

let warned = false;
function warnOnce(message: string, detail: unknown = '') {
	if (warned) return;
	warned = true;
	console.warn(`[eva-post] ${message}; drawing the page without post-processing`, detail);
}

/**
 * Starts the post layer inside `layer`. Calls `onFail` when WebGPU is missing,
 * cannot start or is lost. The engine and vgpu load only when WebGPU exists.
 */
export function mountPost(layer: HTMLElement, initialMode: PostMode, onFail: () => void) {
	let mode = initialMode;
	let handle: PostHandle | undefined;
	let stopped = false;

	const fail = (message: string, detail?: unknown) => {
		if (stopped) return;
		warnOnce(message, detail);
		onFail();
	};

	if (!('gpu' in navigator)) {
		fail('WebGPU is not available');
		return { setMode() {}, stop() {} };
	}

	// A canvas keeps the WebGPU device that configured it, so each run gets its
	// own. The engine moves these into open overlays, so they are removed by hand.
	const light = document.createElement('canvas');
	const vignette = document.createElement('div');
	const grain = document.createElement('div');
	light.className = 'eu-post-light';
	vignette.className = 'eu-post-vignette';
	grain.className = 'eu-post-grain';
	layer.append(light, vignette, grain);

	async function start() {
		const { startPost } = await import('./engine.js');
		if (stopped) return;
		const started = await startPost(layer, light, vignette, grain, mode, (reason) =>
			fail(`GPU device lost (${reason})`)
		);
		if (stopped) return started.stop();
		handle = started;
		handle.setMode(mode);
	}
	start().catch((error: unknown) => fail('WebGPU could not start', error));

	return {
		setMode(next: PostMode) {
			mode = next;
			handle?.setMode(next);
		},
		stop() {
			stopped = true;
			handle?.stop();
			light.remove();
			vignette.remove();
			grain.remove();
		}
	};
}
