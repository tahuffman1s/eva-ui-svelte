import * as THREE from 'three';
import { Bin } from './bin.js';
import { RELIEF_UNIT } from './constants.js';
import {
	buildFootprintReticle,
	buildMarkerGeometry,
	buildSpikeGaugeGeometry
} from './marker-geometry.js';
import { evalSpikesAt, type NormalizedSpike } from './spikes.js';
import type { TopoModel } from './model.svelte.js';

export interface SpinningMarker {
	mesh: THREE.Object3D;
	terrainY: number;
	altOff: number;
	wx: number;
	wz: number;
	angle: number;
}

export interface MarkerAnchor {
	wx: number;
	wz: number;
	terrainY: number;
	altOff: number;
}

/** Markers with their drop lines and footprints, the spike gauges, and the points labels hang from. */
export function createOverlay(model: TopoModel) {
	const group = new THREE.Group();
	const gaugeGroup = new THREE.Group();
	const bin = new Bin(group, gaugeGroup);
	const spinning: SpinningMarker[] = [];
	const markerAnchors = new Map<string, MarkerAnchor>();
	const zoneAnchors = new Map<string, THREE.Vector3>();

	const clear = () => {
		bin.clear();
		spinning.length = 0;
		markerAnchors.clear();
		zoneAnchors.clear();
	};

	const build = () => {
		clear();
		const {
			skin: s,
			markers: list,
			showMarkers: markersVisible,
			zones: zList,
			spikes: curSpikes,
			pinnedMarkerId: pinId,
			surface: surf,
			halfW: hw,
			halfD: hd,
			relief: rel
		} = model;
		const a2w = (alt: number) => (alt / model.elevSpan) * RELIEF_UNIT * rel * 1.15;

		// 3D Markers
		if (markersVisible) {
			for (const m of list) {
				const wx = m.px * hw;
				const wz = m.pz * hd;
				const terrainY = surf.normAt(m.px, m.pz) * RELIEF_UNIT * rel;
				const altOff = Math.max(0.08, a2w(m.altitude ?? 0));
				const groundY = terrainY + evalSpikesAt(wx, wz, curSpikes, model.spikeAnim.blend);
				const topY = groundY + altOff;
				const toneHex = s.tones[m.tone ?? 'amber'];
				const color = new THREE.Color(toneHex);
				const isLocked = m.id === pinId;

				markerAnchors.set(m.id, { wx, wz, terrainY, altOff });

				const { edges, core } = buildMarkerGeometry(m.shape ?? (isLocked ? 'octahedron' : 'pin'));
				const edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.96 });
				const coreMat = new THREE.MeshBasicMaterial({
					color,
					transparent: true,
					opacity: isLocked ? 0.24 : 0.16,
					depthWrite: false
				});
				const holder = new THREE.Group();
				holder.position.set(wx, topY, wz);
				holder.add(new THREE.Mesh(core, coreMat));
				holder.add(new THREE.LineSegments(edges, edgeMat));
				group.add(holder);
				spinning.push({ mesh: holder, terrainY, altOff, wx, wz, angle: Math.atan2(wx, -wz) });
				bin.add(edges, core, edgeMat, coreMat);

				if (topY - groundY > 0.1) {
					const dropGeo = new THREE.BufferGeometry().setFromPoints([
						new THREE.Vector3(wx, topY - 0.1, wz),
						new THREE.Vector3(wx, groundY + 0.03, wz)
					]);
					const dropMat = new THREE.LineDashedMaterial({
						color,
						dashSize: 0.12,
						gapSize: 0.09,
						transparent: true,
						opacity: isLocked ? 0.9 : 0.62
					});
					const dropLine = new THREE.Line(dropGeo, dropMat);
					dropLine.computeLineDistances();
					group.add(dropLine);
					bin.add(dropGeo, dropMat);
				}

				const retGeo = buildFootprintReticle(isLocked ? 0.34 : 0.16, isLocked);
				const retMat = new THREE.LineBasicMaterial({
					color: isLocked ? new THREE.Color(s.tones.red) : color,
					transparent: true,
					opacity: isLocked ? 0.92 : 0.72
				});
				const retLines = new THREE.LineSegments(retGeo, retMat);
				retLines.position.set(wx, groundY + 0.035, wz);
				group.add(retLines);
				bin.add(retGeo, retMat);
			}
		}

		// Zone Label Anchors (all custom polygons, circles, and radials render via unified GPU SDF!)
		const sampleSurfY = (px: number, pz: number) =>
			surf.normAt(px, pz) * RELIEF_UNIT * rel + evalSpikesAt(px * hw, pz * hd, curSpikes, 1);

		for (const z of zList) {
			if (z.label) {
				const cy = sampleSurfY(z.px, z.pz) + 0.18;
				zoneAnchors.set(z.key, new THREE.Vector3(z.px * hw, cy, z.pz * hd));
			}
		}

		// Blinking 3D vertical graduated scale gauge beside each active spike (from video at 3.3s!)
		for (const sp of curSpikes) {
			if (!sp.gauge) continue;
			const baseY = surf.normAt(sp.wx / hw, sp.wz / hd) * RELIEF_UNIT * rel;
			const peakY = baseY + evalSpikesAt(sp.wx, sp.wz, [sp], 1);
			const gaugeGeo = buildSpikeGaugeGeometry(
				sp.wx + 0.44,
				sp.wz + 0.08,
				Math.max(0.02, baseY - 0.12),
				peakY + 0.02
			);
			const gaugeMat = new THREE.LineBasicMaterial({
				color: new THREE.Color(s.tones[sp.tone ?? 'red']),
				transparent: true,
				opacity: 0.95
			});
			gaugeGroup.add(new THREE.LineSegments(gaugeGeo, gaugeMat));
			bin.add(gaugeGeo, gaugeMat);
		}
	};

	/** Turns and bobs the markers, and lifts them with the spikes. */
	const animate = (elapsed: number, spikes: NormalizedSpike[], blend: number, still: boolean) => {
		for (const m of spinning) {
			const y = m.terrainY + evalSpikesAt(m.wx, m.wz, spikes, blend) + m.altOff;
			if (!still) m.mesh.rotation.y = elapsed * 0.72 + m.angle;
			m.mesh.position.y = still ? y : y + Math.sin(elapsed * 2.1 + m.angle) * 0.03;
		}
	};

	return {
		group,
		gaugeGroup,
		spinning,
		markerAnchors,
		zoneAnchors,
		build,
		animate,
		dispose: clear
	};
}
