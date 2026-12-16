import * as THREE from 'three';
import { markBloomCanvasDirty, registerBloomCanvas } from '../../core/post-sync.js';
import { CAM_FOV_DEG, DEG, RELIEF_UNIT } from './constants.js';
import { createHudProjector, type HudRefs } from './hud.js';
import { createLayers } from './layer-meshes.js';
import { createOverlay } from './overlay-meshes.js';
import { createTerrain } from './terrain-mesh.js';
import type { TopoModel } from './model.svelte.js';

/**
 * Mounts the map on a canvas: renderer, meshes and the frame loop. The loop sleeps
 * when nothing moves, offscreen and in a hidden tab. Throws when WebGL is unavailable.
 */
export function createTopoScene(
	canvas: HTMLCanvasElement,
	stage: HTMLElement,
	model: TopoModel,
	hud: HudRefs
) {
	const renderer = new THREE.WebGLRenderer({
		canvas,
		antialias: true,
		powerPreference: 'high-performance'
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(CAM_FOV_DEG, 1, 0.1, 120);
	const terrain = createTerrain(model);
	const layers = createLayers(model);
	const overlay = createOverlay(model);
	scene.add(terrain.group, layers.group, overlay.group, overlay.gaugeGroup);
	const updateHud = createHudProjector(hud, model, overlay, camera);
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

	let visible = true;
	let raf = 0;
	let previous: number | null = null;
	let elapsed = 0;
	let dirty = true;
	let gaugeShown = false;

	const start = () => {
		if (!visible || document.hidden || raf) return;
		previous = null;
		raf = requestAnimationFrame(tick);
	};
	const stop = () => {
		cancelAnimationFrame(raf);
		raf = 0;
	};
	const wake = () => {
		dirty = true;
		start();
	};

	const resize = () => {
		const w = Math.max(1, stage.clientWidth);
		const h = Math.max(1, stage.clientHeight);
		if (w === model.size.w && h === model.size.h && camera.aspect === w / h) return;
		model.size = { w, h };
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		wake();
	};

	/** Puts the eye on its orbit, lifted above any terrain it would sink into. */
	const placeCamera = () => {
		const [x, eyeY, z] = model.camera.position();
		const { surface, halfW, halfD, relief } = model;
		let y = eyeY;
		if (!surface.isFlat) {
			const nx = Math.max(-1, Math.min(1, x / halfW));
			const nz = Math.max(-1, Math.min(1, z / halfD));
			y = Math.max(y, surface.normAt(nx, nz) * RELIEF_UNIT * relief + 0.35);
		}
		camera.position.set(x, y, z);
		const { now } = model.camera;
		camera.lookAt(now.x, now.y, now.z);
		camera.updateMatrixWorld();
	};

	function tick(now: number) {
		raf = 0;
		if (!visible || document.hidden) return;
		const dt = previous === null ? 0 : Math.max(0, Math.min(0.05, (now - previous) / 1000));
		previous = now;
		const still = reducedMotion.matches;
		if (!still) elapsed += dt;

		const { camera: rig, spikeAnim } = model;
		const { autoRotate } = model.props;
		const spinning = !still && !rig.dragging && Boolean(autoRotate);
		if (spinning) rig.goal.yaw += (typeof autoRotate === 'number' ? autoRotate : 4) * DEG * dt;

		const moving = rig.advance(dt, still, model.bounds());
		const spiking = spikeAnim.advance(dt, still);
		const spikes = spikeAnim.visible;
		const gauge = spikeAnim.gaugeVisible(still);
		const bobbing = !still && overlay.spinning.length > 0;
		const animating = moving || spinning || spiking || bobbing;

		if (dirty || animating || gauge !== gaugeShown) {
			dirty = false;
			gaugeShown = gauge;
			placeCamera();
			terrain.setSpikes(spikes, spikeAnim.blend);
			overlay.gaugeGroup.visible = gauge;
			overlay.animate(elapsed, spikes, spikeAnim.blend, still);
			renderer.render(scene, camera);
			markBloomCanvasDirty(canvas);
			updateHud(spikes, spikeAnim.blend);
		}
		if (animating || (!still && spikeAnim.phase === 'active')) raf = requestAnimationFrame(tick);
	}

	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(stage);
	const visibilityObserver = new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			if (visible) wake();
			else stop();
		},
		{ threshold: 0.02 }
	);
	visibilityObserver.observe(stage);
	const onVisibilityChange = () => (document.hidden ? stop() : wake());
	document.addEventListener('visibilitychange', onVisibilityChange);
	reducedMotion.addEventListener('change', wake);
	canvas.addEventListener('webglcontextrestored', wake);
	// The bloom layer asks settled canvases for one fresh frame before it samples them.
	const unregister = registerBloomCanvas(canvas, () => renderer.render(scene, camera));

	model.wake = wake;
	resize();

	return {
		terrain,
		layers,
		overlay,
		wake,
		setBackground: (hex: string) => renderer.setClearColor(hex, 1),
		dispose() {
			stop();
			unregister();
			if (model.wake === wake) model.wake = () => {};
			document.removeEventListener('visibilitychange', onVisibilityChange);
			reducedMotion.removeEventListener('change', wake);
			canvas.removeEventListener('webglcontextrestored', wake);
			resizeObserver.disconnect();
			visibilityObserver.disconnect();
			overlay.dispose();
			layers.dispose();
			terrain.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
