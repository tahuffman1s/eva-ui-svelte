import { untrack } from 'svelte';
import { playSfx } from '../../core/sfx.js';
import type { EvaContext } from '../../core/theme.js';
import { loadSurface, surfaceKey, type LoadedTerrain } from './async-surface.js';
import { planeHalfDims } from './camera.js';
import { CameraRig, type CameraBounds } from './camera-rig.js';
import { markerMeta } from './format.js';
import { geoProjection } from './mercator.js';
import {
	contourBands,
	measurePeaks,
	resolveMarkers,
	resolveSpikes,
	stackLayers,
	waterCutoff
} from './resolve.js';
import { resolveZones } from './resolve-zones.js';
import { TOPO_SKIN } from './skin.js';
import { SpikeAnimator } from './spikes.js';
import { buildGridSurface, resolveSyncSurface, type ResolvedSurface } from './surface.js';
import { isCustomSurface, isGeoSurface } from './tile-source.js';
import type { EvaTopoMapProps, TopoViewPreset } from './types.js';

/** The two props the map itself can change. */
export interface TopoBindings {
	view: TopoViewPreset | undefined;
	selected: string | null | undefined;
}

/**
 * Everything the map derives from its props, and the state that outlives a move
 * between the page and the fullscreen dialog. The scene reads it; the HUD shows it.
 */
export class TopoModel {
	readonly props: Omit<EvaTopoMapProps, 'view' | 'selectedMarkerId'>;
	readonly #bind: TopoBindings;
	readonly #eva: EvaContext;

	isFullscreen = $state(false);
	hoveredId = $state<string | null>(null);
	status = $state<'idle' | 'loading' | 'error'>('idle');
	#loaded = $state.raw<LoadedTerrain | null>(null);

	/** Set by the scene that is mounted now. */
	size = { w: 1, h: 1 };
	wake = () => {};
	readonly camera: CameraRig;
	readonly spikeAnim: SpikeAnimator;

	constructor(props: TopoModel['props'], bind: TopoBindings, eva: EvaContext) {
		this.props = props;
		this.#bind = bind;
		this.#eva = eva;
		this.camera = untrack(() => new CameraRig(this.view, this.yaw, props.pitch));
		this.spikeAnim = untrack(() => new SpikeAnimator(this.spikes));

		$effect(() => this.spikeAnim.set(this.spikes));
		$effect(() => this.#load(this.#key));
		$effect(() => {
			if (this.#key) return;
			const [min, max] = this.surface.range;
			untrack(() => props.onSurfaceLoad?.({ min, max, width: 128, height: 128 }));
		});
	}

	#load(key: string | null) {
		if (!key) {
			this.status = 'idle';
			return;
		}
		let cancelled = false;
		this.status = 'loading';
		untrack(() => loadSurface(this.props.surface, key)).then(
			(terrain) => {
				if (cancelled) return;
				this.#loaded = terrain;
				this.status = 'idle';
				const { data, range } = terrain;
				this.props.onSurfaceLoad?.({
					min: range[0],
					max: range[1],
					width: data[0]?.length ?? 0,
					height: data.length
				});
			},
			(error: unknown) => {
				if (cancelled) return;
				this.status = 'error';
				this.props.onSurfaceError?.(error instanceof Error ? error : new Error(String(error)));
			}
		);
		return () => {
			cancelled = true;
		};
	}

	get yaw() {
		return this.props.yaw ?? 22;
	}
	get unit() {
		return this.props.unit ?? 'M';
	}
	get relief() {
		return this.props.relief ?? 1;
	}
	get frame() {
		return this.props.frame ?? false;
	}
	get showLabels() {
		return this.props.showLabels ?? true;
	}
	get showMarkers() {
		return this.props.showMarkers ?? true;
	}
	get tooltip() {
		return this.props.tooltip ?? 'hover';
	}
	get controls() {
		return this.props.controls ?? true;
	}
	get fullscreen() {
		return this.props.fullscreen ?? true;
	}
	get interactive() {
		return this.props.interactive ?? true;
	}
	get ariaLabel() {
		return this.props.ariaLabel ?? '3D topographic elevation map';
	}
	get view() {
		return this.#bind.view ?? this.props.defaultView ?? '3d';
	}

	readonly skin = $derived.by(() => TOPO_SKIN[this.#eva.theme]);
	readonly resolution = $derived.by(() =>
		Math.max(48, Math.min(256, Math.round(this.props.resolution ?? 196)))
	);

	// Surface
	readonly #key = $derived.by(() => surfaceKey(this.props.surface));
	readonly geo = $derived.by(() => {
		const { surface } = this.props;
		return isGeoSurface(surface) ? surface : null;
	});
	readonly #projection = $derived.by(() => this.geo && geoProjection(this.geo));

	readonly surface = $derived.by((): ResolvedSurface => {
		const { surface, elevationRange } = this.props;
		if (surface === 'flat') {
			const tallest = Math.max(0, ...(this.props.markers ?? []).map((m) => m.altitude ?? 0));
			const top = tallest > 0 ? Math.max(100, Math.ceil((tallest * 1.4) / 50) * 50) : 500;
			return resolveSyncSurface(surface, elevationRange ?? [0, top]);
		}
		const loaded = this.#loaded;
		if (loaded && loaded.key === this.#key) {
			const minSpan = this.geo ? 25 : 1;
			return buildGridSurface(loaded.data, elevationRange ?? loaded.range, minSpan, loaded.aspect);
		}
		return resolveSyncSurface(surface, elevationRange);
	});

	readonly #half = $derived.by(() => planeHalfDims(this.surface.aspect));
	get halfW() {
		return this.#half[0];
	}
	get halfD() {
		return this.#half[1];
	}
	get elevMax() {
		return this.surface.range[1];
	}
	get elevSpan() {
		return Math.max(1, this.surface.range[1] - this.surface.range[0]);
	}

	readonly contourLevels = $derived.by(() =>
		contourBands(this.props.contourLevels ?? 22, this.props.step, this.elevSpan)
	);
	readonly waterLevel = $derived.by(() =>
		waterCutoff(this.props.waterLevel, this.surface.isFlat, this.surface.range[0], this.elevSpan)
	);

	// What sits on it
	readonly markers = $derived.by(() => resolveMarkers(this.props.markers ?? [], this.#projection));
	readonly spikes = $derived.by(() =>
		resolveSpikes(this.props.spikes ?? [], this.#projection, this.halfW, this.halfD)
	);
	readonly hasSpikes = $derived.by(() => this.spikes.length > 0);
	readonly zones = $derived.by(() => {
		if (this.props.showZones === false) return [];
		const { surface } = this.props;
		const radiusKm = isCustomSurface(surface) ? Math.max(0.5, surface.radiusKm ?? 12) : null;
		return resolveZones(this.props.zones ?? [], this.#projection, radiusKm);
	});

	// What floats above it
	readonly activeLayers = $derived.by(() =>
		(this.props.layers ?? []).filter((l) => l.visible !== false)
	);
	readonly hasLayers = $derived.by(() => this.activeLayers.length > 0);
	readonly #stack = $derived.by(() =>
		stackLayers(
			this.activeLayers,
			measurePeaks(this.surface, this.relief, this.spikes),
			this.props.layerGap ?? 1.45,
			this.surface.isFlat
		)
	);
	get layerOffsets() {
		return this.#stack.offsets;
	}
	get ceiling() {
		return this.#stack.ceiling;
	}

	/** The marker that stays open: the selected one, or the first `locked` one. */
	readonly pinnedMarkerId = $derived.by(() => {
		if (!this.showMarkers) return null;
		if (this.#bind.selected !== undefined) return this.#bind.selected;
		const initial = this.props.defaultSelectedMarkerId;
		if (initial === null) return null;
		const { markers } = this;
		if (initial && markers.some((m) => m.id === initial)) return initial;
		return markers.find((m) => m.locked)?.id ?? null;
	});
	/** The marker whose tooltip shows. */
	readonly displayedMarker = $derived.by(() => {
		if (!this.showMarkers || this.tooltip === false) return null;
		const find = (id: string | null) => this.markers.find((m) => m.id === id);
		const hovered = this.tooltip === 'hover' ? find(this.hoveredId) : undefined;
		return hovered ?? find(this.pinnedMarkerId) ?? null;
	});
	readonly displayedMeta = $derived.by(() =>
		this.displayedMarker ? this.metaOf(this.displayedMarker) : ''
	);

	/** Buttons sit over the top right corner of the stage. */
	get hasFloatingControls() {
		return !this.props.header && (this.controls || this.fullscreen);
	}

	metaOf(marker: TopoModel['markers'][number]) {
		return markerMeta(marker, this.surface, this.geo !== null, this.unit);
	}

	bounds(): CameraBounds {
		const { w, h } = this.size;
		return {
			aspect: w > 1 && h > 1 ? w / h : 1.55,
			layered: this.hasLayers && this.view !== 'top',
			ceiling: this.ceiling,
			halfW: this.halfW,
			halfD: this.halfD
		};
	}

	/** Points the camera at the current view preset. */
	frameCamera() {
		const { view, yaw, hasLayers } = this;
		this.camera.frame({ view, yaw, pitch: this.props.pitch, hasLayers }, this.bounds());
	}

	pickView(next: TopoViewPreset) {
		playSfx('cut');
		this.#bind.view = next;
		this.props.onViewChange?.(next);
	}

	selectMarker(id: string | null) {
		playSfx(id ? 'select' : 'click');
		this.#bind.selected = id;
		this.props.onSelectMarker?.(id);
	}

	zoomBy(factor: number) {
		playSfx('click');
		this.camera.zoomTo(this.camera.goal.dist * factor, this.bounds());
		this.wake();
	}

	toggleFullscreen() {
		playSfx('cut');
		this.isFullscreen = !this.isFullscreen;
	}
}
