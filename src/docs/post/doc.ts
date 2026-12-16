import type { ComponentDoc } from '../types.js';

export const doc: ComponentDoc = {
	title: 'Post Layer',
	jp: '後処理',
	group: 'Effects',
	description:
		'Makes a Modern or Mono page look like a photographed monitor. It adds bloom, film grain and a vignette with WebGPU. Put it directly inside EvaShell. Where WebGPU is missing, and in Original, it draws nothing.',
	peers: ['vgpu@0.6.0'],
	examples: [
		{
			file: 'Preview',
			title: 'Preview',
			text: 'Press P to turn it on and off. Add ?post=0 to the address to start with it off.'
		}
	],
	api: [
		{
			component: 'EvaPostLayer',
			props: [
				{
					name: 'theme',
					type: "'original' | 'modern' | 'mono'",
					default: "the shell's theme",
					text: 'Which look to draw.'
				}
			]
		},
		{
			component: 'Attributes for your own elements',
			props: [
				{
					name: 'data-bloom',
					type: "'' | 'text' | 'box text' | '::before' | '::after'",
					text: 'Makes an element glow: its box, its text, both, or a pseudo-element.'
				},
				{
					name: 'data-bloom-skip',
					type: "''",
					text: 'Keeps a part of a glowing SVG out of the bloom.'
				},
				{
					name: 'data-bloom-occlude',
					type: "''",
					text: 'Hides the glow behind an opaque bar, such as a sticky header.'
				},
				{
					name: 'data-bloom-cover',
					type: "''",
					text: 'Marks a full-screen overlay. While it is open, only its contents glow.'
				}
			]
		}
	]
};
