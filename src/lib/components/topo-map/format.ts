import type { ResolvedMarker } from './resolve.js';
import type { ResolvedSurface } from './surface.js';

const signed = (n: number, text: string) => `${n >= 0 ? '+' : ''}${text}`;

export function formatLatLng(lat: number, lng: number) {
	const ns = lat >= 0 ? 'N' : 'S';
	const ew = lng >= 0 ? 'E' : 'W';
	return `${Math.abs(lat).toFixed(2)}°${ns} ${Math.abs(lng).toFixed(2)}°${ew}`;
}

/** Where a marker is and how high, for its tooltip. */
export function markerMeta(
	marker: ResolvedMarker,
	surface: ResolvedSurface,
	isGeo: boolean,
	unit: string
): string {
	const ground = Math.round(surface.valueAt(marker.px, marker.pz));
	const alt = Math.round(marker.altitude ?? 0);
	if (isGeo && marker.lat !== undefined && marker.lng !== undefined) {
		const total = (ground + alt).toLocaleString('en-US');
		return `${formatLatLng(marker.lat, marker.lng)} · ${total}${unit}`;
	}
	const grid = `GRID ${signed(marker.px, marker.px.toFixed(2))}, ${signed(marker.pz, marker.pz.toFixed(2))}`;
	return surface.isFlat
		? `${grid} · ALT ${signed(alt, String(alt))}${unit}`
		: `${grid} · VAL ${ground.toLocaleString('en-US')}${unit}`;
}

/** Five elevation labels, highest first. */
export function rulerTicks(max: number, span: number, unit: string): string[] {
	return Array.from({ length: 5 }, (_, i) => {
		const value = Math.round(max - (i / 4) * span);
		return `${value > 0 ? '+' : ''}${value.toLocaleString('en-US')}${unit}`;
	});
}
