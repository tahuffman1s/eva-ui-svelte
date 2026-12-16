import * as THREE from 'three';
import type { EvaTheme } from '../../core/theme.js';
import type { TopoTone } from './types.js';

export interface TopoCartoSkin {
	bedDark: string;
	bedMid: string;
	bedBright: string;
	lineMicro: string;
	linePrimary: string;
	lineIndex: string;
	lineVein: string;
	glow: string;
	regTick: string;
	grainTint: [number, number, number];
	/** [veinWeight, glowWeight, grainAmp, pad] */
	params: [number, number, number, number];
}

export interface TopoSkin {
	bg: string;
	floorTint: string;
	lineLow: string;
	lineHigh: string;
	lineMajor: string;
	gridMajor: string;
	gridTick: string;
	frame: string;
	heatLow: string;
	heatMid: string;
	heatHigh: string;
	stackGrid: string;
	carto: TopoCartoSkin;
	tones: Record<TopoTone, string>;
}

/** Parse #rrggbb directly into [0..1] display-referred RGB (bypassing THREE.Color SRGBToLinear for direct ShaderMaterial output). */
export function setSrgbVec3(target: THREE.Vector3, hex: string): THREE.Vector3 {
	const n = Number.parseInt(hex.slice(1), 16);
	return target.set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

export const TOPO_SKIN: Record<EvaTheme, TopoSkin> = {
	original: {
		bg: '#020503',
		floorTint: '#0b2814',
		lineLow: '#29d960',
		lineHigh: '#8cffb3',
		lineMajor: '#62ff96',
		gridMajor: '#238044',
		gridTick: '#a8ffc5',
		frame: '#3be072',
		heatLow: '#421104',
		heatMid: '#d95614',
		heatHigh: '#ffb648',
		stackGrid: '#e8ca82',
		carto: {
			bedDark: '#020b04',
			bedMid: '#083b17',
			bedBright: '#24b84d',
			lineMicro: '#1aad47',
			linePrimary: '#38f070',
			lineIndex: '#8affad',
			lineVein: '#9effb8',
			glow: '#1f6b33',
			regTick: '#e0ffea',
			grainTint: [0.35, 1.0, 0.45],
			params: [1.0, 1.0, 0.05, 0.0]
		},
		tones: {
			red: '#ff2d20',
			blue: '#1da8ff',
			yellow: '#ffd028',
			amber: '#f08724',
			mint: '#52ff8e'
		}
	},
	modern: {
		bg: '#121215',
		floorTint: '#141d36',
		lineLow: '#3a66cc',
		lineHigh: '#6da0ff',
		lineMajor: '#5e92ff',
		gridMajor: '#2e4680',
		gridTick: '#d5b465',
		frame: '#4b6cb8',
		heatLow: '#291810',
		heatMid: '#a85624',
		heatHigh: '#e3be68',
		stackGrid: '#c7b17b',
		carto: {
			bedDark: '#070a14',
			bedMid: '#0d1834',
			bedBright: '#182f6b',
			lineMicro: '#21418f',
			linePrimary: '#3162db',
			lineIndex: '#5e92ff',
			lineVein: '#294fb0',
			glow: '#183a94',
			regTick: '#d5b465',
			grainTint: [0.35, 0.58, 1.0],
			params: [0.68, 0.38, 0.02, 0.0]
		},
		tones: {
			red: '#e84125',
			blue: '#4f7bf5',
			yellow: '#e8c44a',
			amber: '#d5b465',
			mint: '#74c9a0'
		}
	},
	mono: {
		bg: '#121212',
		floorTint: '#1e1e1e',
		lineLow: '#7c7c7c',
		lineHigh: '#f4f4f5',
		lineMajor: '#d4d4d4',
		gridMajor: '#636363',
		gridTick: '#e5e5e5',
		frame: '#737373',
		heatLow: '#1e1e1e',
		heatMid: '#666666',
		heatHigh: '#ececec',
		stackGrid: '#bcbcbc',
		carto: {
			bedDark: '#0b0b0c',
			bedMid: '#1e1e20',
			bedBright: '#4e4e52',
			lineMicro: '#59595e',
			linePrimary: '#b4b4b8',
			lineIndex: '#f4f4f6',
			lineVein: '#cfcfd4',
			glow: '#38383c',
			regTick: '#e5e5e5',
			grainTint: [1.0, 1.0, 1.0],
			params: [0.72, 0.42, 0.024, 0.0]
		},
		tones: {
			red: '#ffffff',
			blue: '#b8b8b8',
			yellow: '#dcdcdc',
			amber: '#cccccc',
			mint: '#a3a3a3'
		}
	}
};
