import * as THREE from 'three';
import { placeCallout } from './callout.js';
import { evalSpikesAt, type NormalizedSpike } from './spikes.js';
import type { TopoModel } from './model.svelte.js';
import type { createOverlay } from './overlay-meshes.js';

type Point = { x: number; y: number };

/** The HTML the scene positions every frame. Components register their elements here. */
export class HudRefs {
	markers = new Map<string, HTMLElement>();
	zones = new Map<string, HTMLElement>();
	telemetry?: HTMLElement;
	leader?: SVGPathElement;
	callout?: HTMLElement;
	calloutSize = { width: 200, height: 52 };
}

/** Moves the HUD elements to where their 3D anchors land on screen. Writes only what changed. */
export function createHudProjector(
	hud: HudRefs,
	model: TopoModel,
	overlay: ReturnType<typeof createOverlay>,
	camera: THREE.Camera
) {
	const written = new WeakMap<Element, string>();
	const ndc = new THREE.Vector3();

	const project = (x: number, y: number, z: number): Point | null => {
		ndc.set(x, y, z).project(camera);
		if (ndc.z < -1 || ndc.z > 1) return null;
		const { w, h } = model.size;
		return { x: (ndc.x * 0.5 + 0.5) * w, y: (-ndc.y * 0.5 + 0.5) * h };
	};

	const place = (el: HTMLElement | SVGElement, transform: string | null) => {
		const next = transform ?? 'hidden';
		if (written.get(el) === next) return;
		written.set(el, next);
		el.style.opacity = transform === null ? '0' : '1';
		if (transform) el.style.transform = transform;
	};
	const centred = (p: Point | null) =>
		p && `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%)`;

	const updateZones = () => {
		const { w, h } = model.size;
		const right = model.props.elevationRuler ? 76 : 16;
		for (const [key, el] of hud.zones) {
			const at = overlay.zoneAnchors.get(key);
			const p = at ? project(at.x, at.y, at.z) : null;
			const inside = p && p.x > 16 && p.x < w - right && p.y > 14 && p.y < h - 14;
			place(el, inside ? centred(p) : null);
		}
	};

	const updateCallout = (at: Point | null) => {
		const { callout, leader } = hud;
		if (!callout || !leader) return;
		if (!at) {
			place(callout, null);
			place(leader, null);
			return;
		}
		const { x, y, path } = placeCallout({
			...at,
			...hud.calloutSize,
			stageW: model.size.w,
			stageH: model.size.h,
			hasRuler: model.props.elevationRuler ?? false,
			hasTopRight: model.hasFloatingControls
		});
		place(callout, `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`);
		place(leader, '');
		leader.setAttribute('d', path);
	};

	const updateMarkers = (spikes: NormalizedSpike[], blend: number) => {
		const openId = model.displayedMarker?.id;
		let open: Point | null = null;
		for (const [id, el] of hud.markers) {
			const a = overlay.markerAnchors.get(id);
			if (!a) continue;
			const lift = evalSpikesAt(a.wx, a.wz, spikes, blend);
			const p = project(a.wx, a.terrainY + lift + a.altOff, a.wz);
			if (id === openId) open = p;
			place(el, centred(p));
		}
		updateCallout(open);
	};

	return (spikes: NormalizedSpike[], blend: number) => {
		const readout = model.camera.readout();
		if (hud.telemetry && hud.telemetry.textContent !== readout) hud.telemetry.textContent = readout;
		updateZones();
		updateMarkers(spikes, blend);
	};
}
