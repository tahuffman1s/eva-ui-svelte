import type { FitViewOptions } from '@xyflow/svelte';
import type { EvaFlowCell, EvaFlowGraph, EvaFlowNode } from './types.js';

function column(prefix: string, labels: string[]): EvaFlowCell[] {
	return labels.map((label, i) => ({ id: `${prefix}${i}`, label: label || undefined }));
}

export const EVA_FLOW_SAMPLE: EvaFlowGraph = {
	nodes: [
		{
			id: 'main',
			type: 'stack',
			size: 'lg',
			position: { x: -60, y: -40 },
			tags: [
				{ at: 0, label: 'A-4' },
				{ at: 6, label: 'B-4' },
				{ at: 15, label: 'C-4' },
				{ at: 17, label: 'D-4' },
				{ at: 19, label: 'E-4' }
			],
			cells: column('m', [
				'pushq',
				'pushq 2',
				'',
				'clrw 0',
				'rdblk',
				'',
				'',
				'',
				'',
				'fetch 1',
				'pushq',
				'mskint',
				'lpcnt 3',
				'',
				'',
				'',
				'shfl',
				'trap 2',
				'',
				'',
				'ptr, q',
				'movq',
				'kbrk'
			]),
			banner: { text: 'MAIN', sub: ['kmain', 'rv 4', 'op 1.3', 'k4 sys'] }
		},
		{
			id: 'dma',
			type: 'stack',
			position: { x: 236, y: -34 },
			name: 'DMAsys',
			namePosition: 'top',
			tags: [
				{ at: 0, label: 'A-2' },
				{ at: 3, label: 'B-2' },
				{ at: 13, label: 'D-2' },
				{ at: 15, label: 'E-2' }
			],
			cells: column('d', [
				'ldwrd',
				'bkslot',
				'',
				'rdwr word',
				'bkslot',
				'dmaxfr',
				'hndler',
				'data',
				'close',
				'',
				'',
				'stbyte',
				'header',
				'',
				'xchg word',
				'dmapr'
			])
		},
		{
			id: 'sync',
			type: 'stack',
			position: { x: 172, y: 300 },
			name: 'SYNCsys',
			gutterWidth: 40,
			cellWidth: 60,
			tags: [
				{ at: 0, label: 'A-3' },
				{ at: 6, label: 'B-3' },
				{ at: 9, label: 'C-3' }
			],
			cells: column('s', [
				'popq',
				'popl',
				'popdq',
				'',
				'wrblk',
				'flags',
				'wrt-xchg',
				'ofs write',
				'wrtfl',
				'',
				'',
				'flags',
				'end of blk',
				'',
				'',
				'pushq',
				'write',
				'jcnt_2',
				'popcs',
				'',
				'',
				'jzerr09',
				'rts',
				'wrt close',
				'flags',
				'close',
				''
			])
		},
		{
			id: 'kr',
			type: 'stack',
			position: { x: 448, y: 150 },
			name: 'KRsys',
			tags: [
				{ at: 0, label: 'A-1' },
				{ at: 6, label: 'B-1' },
				{ at: 7, label: 'C-1' },
				{ at: 10, label: 'D-1' },
				{ at: 12, label: 'E-1' }
			],
			cells: column('k', [
				'cmpwrd',
				'',
				'',
				'movl ofs',
				'fetch time',
				'',
				'',
				'',
				'',
				'loadq',
				'movxa',
				'ldxw',
				'movkey',
				'movbmp',
				'int2b',
				'close 1',
				'close 2',
				'movkey',
				'movb 1',
				'int2b',
				'close 1',
				'cmpwrd',
				'restore',
				'divq 2'
			])
		},
		{
			id: 'qprog',
			type: 'listing',
			position: { x: 650, y: 40 },
			title: 'Q-prog',
			lines: 70,
			seed: 23,
			width: 222,
			sideWidth: 120,
			sections: [
				{
					at: 0,
					label: 'regbl_0a',
					rows: [
						'jzpara_k_c',
						"rmbal. 'c'",
						'jzpara_wsp',
						'',
						'jzerr_11',
						'lochl. 1:',
						"rmbal. 'q'"
					]
				},
				{
					at: 10,
					label: 'intsrv_ii',
					rows: ["rmbal. 'p'", 'jzpara_rs', 'lochl', "rmbal. 'f'", '', '', 'lochl', "rmbal. 's'"]
				},
				{
					at: 20,
					label: 'dmatx_pts',
					rows: [
						'lochl',
						'lochl',
						"rmbal. 'k'",
						'jzpara_rs',
						'lochl',
						'',
						'',
						'jzpara_rs',
						"rmbal. 't'",
						'jzpara_1',
						"'n'",
						'w_s'
					]
				},
				{
					at: 39,
					label: 'vectr_1',
					rows: [
						"rmbal. 'r'",
						'jzpara_i',
						'',
						'jzpara_tag',
						'',
						'',
						'jzerr_01',
						'callrd_spare',
						'callget_ntw'
					]
				}
			],
			ports: [
				{ id: 'q0', at: 9 },
				{ id: 'q1', at: 10 },
				{ id: 'q2', at: 37 }
			]
		},
		{
			id: 'trace',
			type: 'listing',
			position: { x: 990, y: -60 },
			lines: 96,
			seed: 91,
			width: 250,
			sideWidth: 0,
			state: 'breach'
		}
	],
	links: [
		{ id: 'main-dma-a', from: 'main.m2', to: 'dma.d1', weight: 1 },
		{ id: 'main-dma-b', from: 'main.m1', to: 'dma.d14', weight: 1 },
		{ id: 'main-sync', from: 'main.m20', to: 'sync.s0', weight: 1 },
		{ id: 'dma-kr', from: 'dma.d8', to: 'kr.k1', weight: 1 },
		{ id: 'sync-kr', from: 'sync.s2', to: 'kr.k10', weight: 1 },
		{ id: 'kr-q-a', from: 'kr.k0', to: 'qprog.q0', double: true, weight: 2 },
		{ id: 'kr-q-b', from: 'kr.k4', to: 'qprog.q2', weight: 3 }
	]
};

/** Frames the sample like the camera: MAIN and the trace panel are cropped at the edges. */
export const EVA_FLOW_SAMPLE_FIT: FitViewOptions<EvaFlowNode> = {
	padding: '1.5%',
	nodes: [{ id: 'dma' }, { id: 'sync' }, { id: 'kr' }, { id: 'qprog' }]
};
