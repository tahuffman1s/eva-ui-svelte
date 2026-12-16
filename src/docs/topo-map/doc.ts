import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Topographic Map',
	jp: '地形図',
	group: 'Maps',
	description:
		'A 3D contour map for terrain or any grid of numbers. Drag to orbit, Shift+drag to pan, and Ctrl+scroll to zoom. It takes markers, spikes, zones and stacked layers.',
	peers: ['three'],
	examples: [
		{
			file: 'Preview',
			title: 'Preview',
			text: 'Elevation tiles load from the AWS Terrain Tiles open dataset. Set tileUrl to use your own.'
		},
		{
			file: 'Layers',
			title: 'Stacked layers',
			text: 'A heatmap and a tilted grid above generated terrain.'
		},
		{
			file: 'Matrix',
			title: '2D matrix and spike',
			text: 'A grid of numbers with a contour every 20 ms and a signal spike.'
		},
		{
			file: 'Flat',
			title: 'Flat surface',
			text: 'A plain grid with markers. Without a header, the controls sit on the map.'
		}
	],
	api: [
		{
			component: 'EvaTopoMap',
			props: [
				{
					name: 'surface',
					type: 'TopoSurface',
					text: 'Required. Coordinates, a tile grid, generated terrain, a heightmap URL, a 2D matrix, a function, or "flat".'
				},
				{
					name: 'elevationRange',
					type: '[number, number]',
					text: 'Lowest and highest elevation. Taken from the surface when omitted.'
				},
				{ name: 'unit', type: 'string', default: "'M'", text: 'Unit shown after elevations.' },
				{
					name: 'resolution',
					type: 'number',
					default: '196',
					text: 'Mesh divisions per side, 48 to 256.'
				},
				{ name: 'contourLevels', type: 'number', default: '22', text: 'Number of contour bands.' },
				{
					name: 'step',
					type: 'number',
					text: 'Elevation between contours, in unit. Overrides contourLevels.'
				},
				{ name: 'relief', type: 'number', default: '1', text: 'Vertical exaggeration.' },
				{
					name: 'waterLevel',
					type: 'number',
					text: 'Areas below this elevation are black with a shoreline.'
				},
				{
					name: 'spikes',
					type: 'EvaTopoSpike[]',
					default: '[]',
					text: 'Up to 6 spikes, placed by x and z or lat and lng.'
				},
				{
					name: 'zones',
					type: 'EvaTopoZone[]',
					default: '[]',
					text: 'Up to 8 polygons, circles or radial areas draped on the surface.'
				},
				{ name: 'showZones', type: 'boolean', default: 'true', text: 'Shows zones.' },
				{
					name: 'markers',
					type: 'EvaTopoMarker[]',
					default: '[]',
					text: 'Markers, placed by x and z or lat and lng.'
				},
				{
					name: 'showMarkers',
					type: 'boolean',
					default: 'true',
					text: 'Shows markers and their tooltips.'
				},
				{
					name: 'showLabels',
					type: 'boolean',
					default: 'true',
					text: 'Shows zone labels and the layer legend.'
				},
				{
					name: 'tooltip',
					type: "'hover' | 'click' | false",
					default: "'hover'",
					text: 'What opens a marker tooltip. A click pins it.'
				},
				{
					name: 'selectedMarkerId',
					type: 'string | null',
					text: 'The pinned marker. Supports bind:.'
				},
				{
					name: 'defaultSelectedMarkerId',
					type: 'string | null',
					text: 'The marker pinned at first.'
				},
				{
					name: 'onSelectMarker',
					type: '(id: string | null) => void',
					text: 'Called when a marker is pinned or released.'
				},
				{
					name: 'layers',
					type: 'EvaTopoLayer[]',
					default: '[]',
					text: 'Heatmap, contour or grid layers above the surface.'
				},
				{ name: 'layerGap', type: 'number', default: '1.45', text: 'Space between layers.' },
				{
					name: 'frame',
					type: 'boolean',
					default: 'false',
					text: 'Draws a frame with edge ticks.'
				},
				{
					name: 'view',
					type: "'3d' | 'top' | 'low' | 'stack'",
					text: 'Camera preset. Supports bind:.'
				},
				{
					name: 'defaultView',
					type: "'3d' | 'top' | 'low' | 'stack'",
					default: "'3d'",
					text: 'Camera preset at first.'
				},
				{
					name: 'onViewChange',
					type: '(view: TopoViewPreset) => void',
					text: 'Called when the preset changes.'
				},
				{ name: 'yaw', type: 'number', default: '22', text: 'Camera direction in degrees.' },
				{ name: 'pitch', type: 'number', text: 'Camera angle in degrees. Overrides the preset.' },
				{
					name: 'autoRotate',
					type: 'boolean | number',
					default: 'false',
					text: 'Turns the map. A number sets degrees per second.'
				},
				{
					name: 'interactive',
					type: 'boolean',
					default: 'true',
					text: 'Allows orbit, pan and zoom.'
				},
				{
					name: 'header',
					type: 'false | EvaTopoHeader',
					default: 'false',
					text: 'Strip above the map: title, jp, subtitle, badge and badgeTone.'
				},
				{
					name: 'controls',
					type: 'boolean',
					default: 'true',
					text: 'Shows the camera and zoom buttons.'
				},
				{
					name: 'fullscreen',
					type: 'boolean',
					default: 'true',
					text: 'Shows the fullscreen button.'
				},
				{
					name: 'fullscreenFooter',
					type: 'string | Snippet',
					text: 'Content below the map in fullscreen.'
				},
				{
					name: 'elevationRuler',
					type: 'boolean',
					default: 'false',
					text: 'Shows the elevation scale on the right.'
				},
				{
					name: 'readouts',
					type: 'EvaTopoReadout[]',
					text: 'Values with optional bars, bottom left.'
				},
				{
					name: 'telemetry',
					type: 'boolean',
					default: 'false',
					text: 'Shows the camera direction and angle.'
				},
				{ name: 'footer', type: 'string | Snippet', text: 'Content below the map.' },
				{
					name: 'onSurfaceLoad',
					type: '(meta: TopoSurfaceMeta) => void',
					text: 'Called with the elevation range and grid size when a surface is ready.'
				},
				{
					name: 'onSurfaceError',
					type: '(error: Error) => void',
					text: 'Called when elevation data fails to load.'
				},
				{
					name: 'height',
					type: 'number | string',
					default: '520',
					text: 'Pixels or a CSS length.'
				},
				{
					name: 'ariaLabel',
					type: 'string',
					default: "'3D topographic elevation map'",
					text: 'Name for screen readers.'
				}
			]
		}
	]
};
