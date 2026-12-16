import type * as THREE from 'three';

type Disposable = THREE.BufferGeometry | THREE.Material;

/** Owns the geometries and materials in some groups, so a rebuild frees the last build. */
export class Bin {
	#groups: THREE.Group[];
	#items: Disposable[] = [];

	constructor(...groups: THREE.Group[]) {
		this.#groups = groups;
	}

	add(...items: Disposable[]) {
		this.#items.push(...items);
	}

	clear() {
		for (const group of this.#groups) group.clear();
		for (const item of this.#items) item.dispose();
		this.#items = [];
	}
}

export const quadCorners = (hw: number, hd: number): [number, number][] => [
	[-hw, -hd],
	[hw, -hd],
	[hw, hd],
	[-hw, hd]
];
