import * as THREE from 'three';
import type { TopoMarkerShape } from './types.js';

export function buildMarkerGeometry(shape: TopoMarkerShape): {
	edges: THREE.BufferGeometry;
	core: THREE.BufferGeometry;
} {
	if (shape === 'diamond') {
		const g = new THREE.OctahedronGeometry(0.22, 0);
		g.scale(0.82, 1.4, 0.82);
		return { edges: new THREE.EdgesGeometry(g), core: g };
	}
	if (shape === 'ring') {
		const g = new THREE.TorusGeometry(0.22, 0.024, 6, 20);
		return { edges: new THREE.EdgesGeometry(g), core: g };
	}
	if (shape === 'pin') {
		const g = new THREE.OctahedronGeometry(0.11, 0);
		return { edges: new THREE.EdgesGeometry(g), core: g };
	}
	const g = new THREE.OctahedronGeometry(0.28, 0);
	return { edges: new THREE.EdgesGeometry(g), core: g };
}

export function buildFootprintReticle(radius: number, locked: boolean): THREE.BufferGeometry {
	const segs: number[] = [];
	const steps = 24;
	const addCircle = (r: number) => {
		for (let i = 0; i < steps; i++) {
			const a0 = (i / steps) * Math.PI * 2;
			const a1 = ((i + 1) / steps) * Math.PI * 2;
			segs.push(Math.cos(a0) * r, 0, Math.sin(a0) * r, Math.cos(a1) * r, 0, Math.sin(a1) * r);
		}
	};
	addCircle(radius);
	if (locked) addCircle(radius * 0.5);
	const arm = radius * 1.4;
	segs.push(-arm, 0, 0, arm, 0, 0, 0, 0, -arm, 0, 0, arm);
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
	return geo;
}

/**
 * Builds the iconic vertical graduated red measurement gauge beside an active Evangelion spike
 * (observed in https://i.imgur.com/Y9WPYt1.mp4 at 3.3s–4.5s: spine + fine minor ticks + bold major bars + base chevron).
 */
export function buildSpikeGaugeGeometry(
	x: number,
	z: number,
	yBot: number,
	yTop: number
): THREE.BufferGeometry {
	const segs: number[] = [];
	const h = Math.max(0.5, yTop - yBot);
	// Main vertical spine
	segs.push(x, yBot, z, x, yTop, z);

	// Minor + major horizontal graduations extending to the right (+X) and subtle left notch
	const tickSteps = 20;
	for (let i = 0; i <= tickSteps; i++) {
		const y = yBot + (i / tickSteps) * h;
		const isMajor = i % 4 === 0;
		const rightLen = isMajor ? 0.24 : 0.095;
		const leftLen = isMajor ? 0.07 : 0;
		segs.push(x - leftLen, y, z, x + rightLen, y, z);
		if (isMajor) {
			// Double-thickness major bar for strong CRT presence
			segs.push(x, y + 0.018, z, x + rightLen, y + 0.018, z);
		}
	}

	// Base datum chevron / triangle marker
	segs.push(x - 0.09, yBot - 0.04, z, x + 0.14, yBot - 0.04, z);
	segs.push(x, yBot - 0.04, z, x + 0.14, yBot + 0.07, z);
	segs.push(x + 0.14, yBot - 0.04, z, x + 0.14, yBot + 0.07, z);

	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
	return geo;
}
