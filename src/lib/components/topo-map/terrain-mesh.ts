import * as THREE from 'three';
import { Bin, quadCorners } from './bin.js';
import { HALF, MAX_SPIKES, MAX_ZONES, RELIEF_UNIT, ZONE_SDF_SIZE } from './constants.js';
import { setSrgbVec3 } from './skin.js';
import { SURFACE_FRAG } from './surface-frag.js';
import { SURFACE_VERT } from './surface-vert.js';
import { bakeZoneSdfBuffers } from './zones.js';
import type { TopoModel } from './model.svelte.js';
import type { NormalizedSpike } from './spikes.js';

function createSdfTexture() {
	const buffer = new Uint16Array(ZONE_SDF_SIZE * ZONE_SDF_SIZE * 4);
	const texture = new THREE.DataTexture(
		buffer,
		ZONE_SDF_SIZE,
		ZONE_SDF_SIZE,
		THREE.RGBAFormat,
		THREE.HalfFloatType
	);
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearFilter;
	return { buffer, texture };
}

const vec3 = () => ({ value: new THREE.Vector3() });
const color = () => ({ value: new THREE.Color() });

/** The contoured ground: its mesh, shader, draped zones and optional frame. */
export function createTerrain(model: TopoModel) {
	const group = new THREE.Group();
	const bin = new Bin(group);
	const sdfA = createSdfTexture();
	const sdfB = createSdfTexture();

	const zoneStyle = Array.from({ length: MAX_ZONES }, () => new THREE.Vector4(1, 0, 0, 0.34));
	const zoneContour = Array.from({ length: MAX_ZONES }, () => 1);
	const spikePos = Array.from({ length: MAX_SPIKES }, () => new THREE.Vector4());
	const spikeParams = Array.from({ length: MAX_SPIKES }, () => new THREE.Vector4(0.78, 1, 0, 0));

	// The shader writes display colours as they are. The vec3 entries hold sRGB values;
	// the THREE.Color entries hold linear ones, which upstream draws darker on purpose.
	const uniforms = {
		uBg: vec3(),
		uFloorTint: vec3(),
		uLineLow: color(),
		uGridMajor: color(),
		uGridTick: color(),
		uFrame: color(),
		uBedDark: vec3(),
		uBedMid: vec3(),
		uBedBright: vec3(),
		uLineMicro: vec3(),
		uLinePrimary: vec3(),
		uLineIndex: vec3(),
		uLineVein: vec3(),
		uGlow: vec3(),
		uRegTick: vec3(),
		uGrainTint: vec3(),
		uCartoParams: { value: new THREE.Vector4() },
		uContourLevels: { value: 22 },
		uWaterLevel: { value: -1 },
		uIsFlat: { value: 0 },
		uShowFrame: { value: 0 },
		uAlpha: { value: 1 },
		uPlaneHalf: { value: new THREE.Vector2(HALF, HALF) },
		uReliefScale: { value: RELIEF_UNIT },
		uSpikeCount: { value: 0 },
		uSpikePos: { value: spikePos },
		uSpikeParams: { value: spikeParams },
		uSpikeBlend: { value: 0 },
		uZoneCount: { value: 0 },
		uZoneSdfA: { value: sdfA.texture },
		uZoneSdfB: { value: sdfB.texture },
		uZoneStyle: { value: zoneStyle },
		uZoneContour: { value: zoneContour }
	};

	const material = new THREE.ShaderMaterial({
		vertexShader: SURFACE_VERT,
		fragmentShader: SURFACE_FRAG,
		uniforms,
		side: THREE.DoubleSide
	});
	const frameMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.52 });

	const buildFrame = () => {
		const { surface, halfW: hw, halfD: hd, relief } = model;
		const y0 = -0.04;
		const corners = quadCorners(hw, hd);
		const segs: number[] = [];
		corners.forEach(([x0, z0], i) => {
			const [x1, z1] = corners[(i + 1) % 4];
			segs.push(x0, y0, z0, x1, y0, z1);
			const top = surface.normAt(x0 / hw, z0 / hd) * RELIEF_UNIT * relief;
			if (top > 0.05) segs.push(x0, y0, z0, x0, top, z0);
		});
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
		group.add(new THREE.LineSegments(geometry, frameMaterial));
		bin.add(geometry);
	};

	const build = () => {
		bin.clear();
		const { surface, halfW: hw, halfD: hd, relief, frame, resolution, hasSpikes } = model;
		const simple = surface.isFlat && !hasSpikes;
		const divisions = (half: number) =>
			simple ? 1 : Math.max(24, Math.round(resolution * (half / HALF)));
		const geometry = new THREE.PlaneGeometry(hw * 2, hd * 2, divisions(hw), divisions(hd));
		geometry.rotateX(-Math.PI / 2);
		const position = geometry.attributes.position;
		const heights = new Float32Array(position.count);
		for (let i = 0; i < position.count; i++) {
			heights[i] = surface.normAt(position.getX(i) / hw, position.getZ(i) / hd);
		}
		geometry.setAttribute('aNormH', new THREE.BufferAttribute(heights, 1));
		const mesh = new THREE.Mesh(geometry, material);
		// The shader lifts the plane, so its flat bounds say nothing about visibility.
		mesh.frustumCulled = false;
		group.add(mesh);
		bin.add(geometry);

		uniforms.uIsFlat.value = surface.isFlat ? 1 : 0;
		uniforms.uReliefScale.value = RELIEF_UNIT * relief;
		uniforms.uShowFrame.value = frame ? 1 : 0;
		uniforms.uPlaneHalf.value.set(hw, hd);
		if (frame) buildFrame();
	};

	const bakeZones = () => {
		bakeZoneSdfBuffers(model.zones, sdfA.buffer, sdfB.buffer);
		sdfA.texture.needsUpdate = true;
		sdfB.texture.needsUpdate = true;
	};

	/** Colours, contour density, water and zone styles. */
	const applyStyle = () => {
		const { skin, zones } = model;
		const { carto } = skin;
		setSrgbVec3(uniforms.uBg.value, skin.bg);
		setSrgbVec3(uniforms.uFloorTint.value, skin.floorTint);
		uniforms.uLineLow.value.set(skin.lineLow);
		uniforms.uGridMajor.value.set(skin.gridMajor);
		uniforms.uGridTick.value.set(skin.gridTick);
		uniforms.uFrame.value.set(skin.frame);
		frameMaterial.color.set(skin.frame);
		setSrgbVec3(uniforms.uBedDark.value, carto.bedDark);
		setSrgbVec3(uniforms.uBedMid.value, carto.bedMid);
		setSrgbVec3(uniforms.uBedBright.value, carto.bedBright);
		setSrgbVec3(uniforms.uLineMicro.value, carto.lineMicro);
		setSrgbVec3(uniforms.uLinePrimary.value, carto.linePrimary);
		setSrgbVec3(uniforms.uLineIndex.value, carto.lineIndex);
		setSrgbVec3(uniforms.uLineVein.value, carto.lineVein);
		setSrgbVec3(uniforms.uGlow.value, carto.glow);
		setSrgbVec3(uniforms.uRegTick.value, carto.regTick);
		uniforms.uGrainTint.value.set(...carto.grainTint);
		uniforms.uCartoParams.value.set(...carto.params);
		uniforms.uContourLevels.value = model.contourLevels;
		uniforms.uWaterLevel.value = model.waterLevel;

		uniforms.uZoneCount.value = zones.length;
		zones.forEach((zone, i) => {
			const c = new THREE.Color(zone.color ?? skin.tones[zone.tone ?? 'red']);
			zoneStyle[i].set(c.r, c.g, c.b, zone.opacity);
			zoneContour[i] = zone.contourAware ? 1 : 0;
		});
	};

	const setSpikes = (spikes: NormalizedSpike[], blend: number) => {
		uniforms.uSpikeCount.value = spikes.length;
		uniforms.uSpikeBlend.value = blend;
		spikes.forEach((sp, i) => {
			spikePos[i].set(sp.wx, sp.wz, sp.amplitude, sp.radiusWorld);
			spikeParams[i].set(sp.sharpness, sp.harmonics, 0, 0);
		});
	};

	const dispose = () => {
		bin.clear();
		sdfA.texture.dispose();
		sdfB.texture.dispose();
		material.dispose();
		frameMaterial.dispose();
	};

	return { group, build, bakeZones, applyStyle, setSpikes, dispose };
}
