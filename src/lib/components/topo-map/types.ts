import type { Snippet } from 'svelte';
import type { ClassValue } from 'svelte/elements';
import type { TopoSurface } from './surface-types.js';

export type TopoViewPreset = '3d' | 'top' | 'low' | 'stack';
export type TopoTone = 'red' | 'blue' | 'yellow' | 'amber' | 'mint';
export type TopoMarkerShape = 'octahedron' | 'diamond' | 'pin' | 'ring';
export type TopoLayerKind = 'heatmap' | 'grid' | 'contours';
export type TopoZoneShape = 'polygon' | 'circle' | 'radial';

export interface EvaTopoMarker {
	id: string;
	label: string;
	/** Secondary line shown in the hover/pinned tooltip */
	detail?: string;
	/** Normalized X in [-1..1] across the surface (+X = East) */
	x?: number;
	/** Normalized Z in [-1..1] across the surface (-Z = North) */
	z?: number;
	/** Real-world latitude (projected automatically when `surface` is `{ type: "geo" }`) */
	lat?: number;
	/** Real-world longitude (projected automatically when `surface` is `{ type: "geo" }`) */
	lng?: number;
	/** Elevation offset above local terrain in `unit` (0 sits on the surface) */
	altitude?: number;
	tone?: TopoTone;
	shape?: TopoMarkerShape;
	/** Pins this marker initially if no controlled selection is set */
	locked?: boolean;
}

export interface EvaTopoSpike {
	id?: string;
	/** Normalized X in [-1..1] (or provide lat/lng on geo surfaces) */
	x?: number;
	/** Normalized Z in [-1..1] */
	z?: number;
	lat?: number;
	lng?: number;
	/** Peak vertical displacement in world relief units (default 1.35) */
	amplitude?: number;
	/** Footprint radius in normalized [-1..1] plane space (default 0.24) */
	radius?: number;
	/** Cusp sharpness exponent: lower = sharper needle spire (default 0.78) */
	sharpness?: number;
	/** Adds sharp flanking satellite spires around the main needle (default true) */
	harmonics?: boolean;
	/** Show the blinking 3D vertical graduated measurement scale beside the spike (default true) */
	gauge?: boolean;
	/** Gauge color tone (default "red") */
	tone?: TopoTone;
	label?: string;
}

export type EvaTopoZoneVertex =
	[number, number] | { x?: number; z?: number; lat?: number; lng?: number };

export interface EvaTopoZone {
	id?: string;
	/** Optional zone label shown when showLabels is true */
	label?: string;
	/**
	 * Custom polygon vertices in normalized `[-1..1]` plane space (`[x, z]`) or `{ lat, lng }` on geo surfaces.
	 * Supports arbitrary concave or convex shapes rendered via GPU signed-distance fields.
	 */
	points?: EvaTopoZoneVertex[];
	/** Optional corner rounding for custom `points` polygons in normalized units (default 0.025; 0 = sharp vertices) */
	cornerRadius?: number;
	/** Fallback shape when `points` is omitted: "polygon", "circle", or "radial" (stepped serrated sector) */
	shape?: TopoZoneShape;
	/** Center in normalized [-1..1] plane space (when using circle / radial without `points`) */
	x?: number;
	z?: number;
	/** Real-world center (when surface is `{ type: "geo" }` and using circle / radial without `points`) */
	lat?: number;
	lng?: number;
	/** Radius in normalized [-1..1] plane space (circle / radial) */
	radius?: number;
	/** Real-world radius in km (works on both `{ type: "geo" }` and `{ type: "custom", radiusKm }`) */
	radiusKm?: number;
	/** Number of angular sectors when shape === "radial" (default 12) */
	sectors?: number;
	/** Subtle contour-aware elevation shading & gentle border coupling (default true) */
	contourAware?: boolean;
	/** Interior tint intensity 0..1 (default 0.34 — airy & legible) */
	opacity?: number;
	/** Color tone ("red" | "blue" | "yellow" | "amber" | "mint") */
	tone?: TopoTone;
	/** Optional custom CSS hex color override */
	color?: string;
}

export interface EvaTopoLayer {
	id: string;
	/** Stacked layer rendering mode */
	kind: TopoLayerKind;
	/** Optional label shown in the top-left layer legend when showLabels is true */
	label?: string;
	/** Optional independent surface/matrix for this layer (defaults to base surface) */
	surface?: TopoSurface;
	/** Explicit Y offset above the base datum plane; auto-stacked above terrain peaks & spikes when omitted */
	offsetY?: number;
	/** Optional 3D vertical displacement on this layer (0 = flat sheet, >0 = sculpted relief) */
	relief?: number;
	/** Optional plane tilt around X axis in degrees (e.g. 16 for an angled index grid, default 0) */
	tilt?: number;
	/** Relative plane scale (default 1.0, or 0.9 for grid) */
	scale?: number;
	/** Grid divisions (for "grid") or contour band count (for "heatmap" | "contours") */
	density?: number;
	/** Visual opacity 0..1 */
	opacity?: number;
	/** Accent color tone */
	tone?: TopoTone;
	/** Optional custom CSS hex color override */
	color?: string;
	/** Toggle visibility without removing from array (default true) */
	visible?: boolean;
}

export interface EvaTopoReadout {
	label: string;
	value: string;
	progress?: number;
	tone?: TopoTone;
}

export interface EvaTopoHeader {
	title?: string | Snippet;
	jp?: string | Snippet;
	subtitle?: string | Snippet;
	badge?: string | Snippet;
	badgeTone?: TopoTone;
}

export interface TopoSurfaceMeta {
	min: number;
	max: number;
	width: number;
	height: number;
}

export interface EvaTopoMapProps {
	/** Required elevation surface: geo coordinates, multi-tile grid, procedural terrain, heightmap, 2D matrix, sampler function, or `"flat"`. */
	surface: TopoSurface;
	/** Physical [min, max] elevation range override; auto-derived from DEM / matrix when omitted */
	elevationRange?: [number, number];
	/** Display unit for elevation & tooltips (default "M") */
	unit?: string;
	/** Displaced mesh subdivision along each axis (default 196, clamped 48..256) */
	resolution?: number;
	/** Number of elevation contour bands (default 22) */
	contourLevels?: number;
	/** Physical contour interval in `unit` (overrides contourLevels when set) */
	step?: number;
	/** Vertical exaggeration factor (default 1) */
	relief?: number;
	/** Optional physical water / floor cutoff in `unit` (areas below cut cleanly to black with a glowing shoreline contour) */
	waterLevel?: number;
	/** Signal spikes with optional vertical 3D scale gauge (up to 6) */
	spikes?: EvaTopoSpike[];
	/** Overlapping colored zones draped onto the 3D surface (red/blue/yellow/custom, circle/radial/polygon, up to 8) */
	zones?: EvaTopoZone[];
	/** Show/hide zones without clearing `zones` (default true) */
	showZones?: boolean;
	/** Interactive 3D point markers with hover tooltips and optional click-to-pin */
	markers?: EvaTopoMarker[];
	/** Show/hide all 3D markers, drop-lines, footprints and tooltips without clearing `markers` (default true) */
	showMarkers?: boolean;
	/** Show/hide zone inline labels and stacked layer legend labels (default true) */
	showLabels?: boolean;
	/** How marker tooltips appear: "hover" (hover to inspect, click to pin), "click" (click only), or false to disable (default "hover") */
	tooltip?: 'hover' | 'click' | false;
	/** Pinned marker id. Supports `bind:`. */
	selectedMarkerId?: string | null;
	/** Initial pinned marker id (uncontrolled) */
	defaultSelectedMarkerId?: string | null;
	onSelectMarker?: (id: string | null) => void;
	/** Flexible stacked spatial data layers floating above the base surface */
	layers?: EvaTopoLayer[];
	/** Vertical spacing between auto-stacked layers in world units (default 1.45) */
	layerGap?: number;
	/** Show perimeter frame and edge ticks around the map (default false) */
	frame?: boolean;
	/** Lifecycle callbacks for async geo DEM and heightmap image loads */
	onSurfaceLoad?: (meta: TopoSurfaceMeta) => void;
	onSurfaceError?: (error: Error) => void;
	/** Camera view preset. Supports `bind:`. */
	view?: TopoViewPreset;
	/** Initial camera view preset (default "3d") */
	defaultView?: TopoViewPreset;
	onViewChange?: (view: TopoViewPreset) => void;
	/** Initial camera yaw in degrees (default 22) */
	yaw?: number;
	/** Camera pitch in degrees (overrides active view preset when provided) */
	pitch?: number;
	/** Gentle turntable auto-rotation (true = 4 deg/s, or custom deg/s) */
	autoRotate?: boolean | number;
	/** Drag to orbit, Shift+drag or right-drag to pan, Ctrl/Cmd+wheel or +/− to zoom, hover/click markers (default true) */
	interactive?: boolean;
	/** Optional header strip above the viewport */
	header?: false | EvaTopoHeader;
	/** Show camera view switcher buttons */
	controls?: boolean;
	/** Show a fullscreen dialog toggle button in the map chrome (default true) */
	fullscreen?: boolean;
	/** Optional extra controls/footer rendered at the bottom of the fullscreen dialog */
	fullscreenFooter?: string | Snippet;
	/** Optional right-edge vertical elevation scale ruler (default false) */
	elevationRuler?: boolean;
	/** Optional bottom-left compact telemetry bars */
	readouts?: EvaTopoReadout[];
	/** Optional bottom-left camera AZM / ELV coordinate line (default false) */
	telemetry?: boolean;
	/** Optional bottom footer text */
	footer?: string | Snippet;
	/** Viewport height in px or CSS length (default 520) */
	height?: number | string;
	ariaLabel?: string;
	class?: ClassValue;
}
