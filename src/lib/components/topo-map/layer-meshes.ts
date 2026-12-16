import * as THREE from 'three';
import { DEG } from './constants.js';
import { Bin, quadCorners } from './bin.js';
import { LAYER_FRAG, LAYER_VERT } from './layer-shader.js';
import { resolveSyncSurface } from './surface.js';
import type { TopoModel } from './model.svelte.js';
import type { TopoSkin } from './skin.js';
import type { EvaTopoLayer } from './types.js';

/** Low, mid and high colours of a layer. */
function layerColors(layer: EvaTopoLayer, s: TopoSkin): [THREE.Color, THREE.Color, THREE.Color] {
	let colLow = new THREE.Color(s.heatLow);
	let colMid = new THREE.Color(s.heatMid);
	let colHigh = new THREE.Color(s.heatHigh);

	if (layer.color) {
		const custom = new THREE.Color(layer.color);
		colLow = custom.clone().multiplyScalar(0.24);
		colMid = custom.clone();
		colHigh = custom.clone().offsetHSL(0, 0, 0.18);
	} else if (layer.kind === 'grid') {
		const baseCol = layer.tone ? s.tones[layer.tone] : s.stackGrid;
		colLow = new THREE.Color(baseCol);
		colMid = new THREE.Color(baseCol);
		colHigh = new THREE.Color(baseCol).offsetHSL(0, 0, 0.14);
	} else if (layer.kind !== 'heatmap') {
		const baseCol = layer.tone ? s.tones[layer.tone] : s.lineMajor;
		colLow = new THREE.Color(baseCol).multiplyScalar(0.45);
		colMid = new THREE.Color(baseCol);
		colHigh = new THREE.Color(baseCol).offsetHSL(0, 0, 0.15);
	} else if (layer.tone && layer.tone !== 'amber') {
		const baseCol = new THREE.Color(s.tones[layer.tone]);
		colLow = baseCol.clone().multiplyScalar(0.18);
		colMid = baseCol.clone().multiplyScalar(0.75);
		colHigh = baseCol.clone().offsetHSL(0, 0, 0.22);
	}

	return [colLow, colMid, colHigh];
}

/** Floating heatmap, grid and contour sheets, and the corner rails that tie them to the ground. */
export function createLayers(model: TopoModel) {
	const group = new THREE.Group();
	const bin = new Bin(group);

	const build = () => {
		bin.clear();
		const {
			activeLayers: list,
			layerOffsets: offsets,
			surface: baseSurf,
			halfW: hw,
			halfD: hd,
			skin: s
		} = model;
		if (list.length === 0) return;

		let topOffsetY = 0;

		list.forEach((layer, idx) => {
			const yOff = offsets[idx] ?? 1.85 + idx * 1.45;
			if (yOff > topOffsetY) topOffsetY = yOff;
			const kindIdx = layer.kind === 'heatmap' ? 0 : layer.kind === 'grid' ? 1 : 2;

			const layerSurf = layer.surface ? resolveSyncSurface(layer.surface) : baseSurf;
			const layerScale = layer.scale ?? (layer.kind === 'grid' ? 0.9 : 1.0);
			const layerRelief = layer.relief ?? 0;
			const subDiv = layer.kind === 'grid' && layerRelief === 0 ? 2 : 84;
			const planeW = hw * 2 * layerScale;
			const planeD = hd * 2 * layerScale;
			const geo = new THREE.PlaneGeometry(planeW, planeD, subDiv, subDiv);
			geo.rotateX(-Math.PI / 2);

			const posAttr = geo.attributes.position as THREE.BufferAttribute;
			const normH = new Float32Array(posAttr.count);
			for (let i = 0; i < posAttr.count; i++) {
				const wx = posAttr.getX(i);
				const wz = posAttr.getZ(i);
				const h = layerSurf.normAt(wx / (planeW / 2), wz / (planeD / 2));
				normH[i] = h;
				if (layerRelief > 0) {
					posAttr.setY(i, h * layerRelief);
				}
			}
			geo.setAttribute('aNormH', new THREE.BufferAttribute(normH, 1));

			const [colLow, colMid, colHigh] = layerColors(layer, s);

			const defaultDensity = layer.kind === 'grid' ? 8 : layer.kind === 'heatmap' ? 18 : 16;

			const mat = new THREE.ShaderMaterial({
				vertexShader: LAYER_VERT,
				fragmentShader: LAYER_FRAG,
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				uniforms: {
					uLayerKind: { value: kindIdx },
					uColLow: { value: colLow },
					uColMid: { value: colMid },
					uColHigh: { value: colHigh },
					uDensity: { value: layer.density ?? defaultDensity },
					uOpacity: {
						value:
							layer.opacity ??
							(layer.kind === 'heatmap' ? 0.76 : layer.kind === 'grid' ? 0.68 : 0.7)
					}
				}
			});

			const mesh = new THREE.Mesh(geo, mat);
			mesh.position.y = yOff;
			if (layer.tilt) mesh.rotation.x = layer.tilt * DEG;
			mesh.renderOrder = 2 + idx;
			group.add(mesh);
			bin.add(geo, mat);
		});

		const railSegs: number[] = [];
		for (const [rx, rz] of quadCorners(hw, hd)) {
			railSegs.push(rx, 0, rz, rx, topOffsetY, rz);
		}
		const railGeo = new THREE.BufferGeometry();
		railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railSegs, 3));
		const railMat = new THREE.LineDashedMaterial({
			color: new THREE.Color(s.frame),
			dashSize: 0.14,
			gapSize: 0.14,
			transparent: true,
			opacity: 0.34
		});
		const railLine = new THREE.LineSegments(railGeo, railMat);
		railLine.computeLineDistances();
		group.add(railLine);
		bin.add(railGeo, railMat);
	};

	return { group, build, dispose: () => bin.clear() };
}
