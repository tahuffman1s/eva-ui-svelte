import type { HTMLAttributes } from 'svelte/elements';

export type SyncScenario = 'locked' | 'drifting' | 'lost';
export type SyncAlert = 'standby' | 'contact' | 'critical' | 'berserk';
export type SyncState = 'lock' | 'drift' | 'out';

export interface SyncChannel {
	id: string;
	/** Shown at the left of its row, e.g. "LINK 03". */
	label: string;
	/** Hz; defaults to the reference frequency. Only changes the trace's shape and the ms conversion. */
	frequency?: number;
	/** 0..1 of the scope's half height; default 1. */
	amplitude?: number;
	/** Fixed offset from the reference, degrees, in every scenario; default 0. */
	phase?: number;
	/** Jitter on the offset, degrees; default 1.2. */
	noise?: number;
	/** Offset the channel eases to when the scenario is "drifting" or "lost", degrees; default 0. */
	target?: number;
	/** Slip rate once the scenario is "lost", degrees per second; default 0. */
	drift?: number;
}

export interface SyncReading {
	/** 0..100: the mean of max(0, cos offset) over the channels. */
	ratio: number;
	/** The channel furthest from the reference. */
	worst: { id: string; label: string; offset: number; ms: number };
	/** The fastest-moving channel's offset change over the last second, degrees per second. */
	drift: number;
	/** The channel the drift rate belongs to. */
	fastest: { id: string; label: string };
	/** Ids past the limit. */
	out: string[];
	/** The worst channel state. */
	state: SyncState;
	/** Stepped state by id. */
	states: Record<string, SyncState>;
	/** Current offsets by id, degrees in -180..180. */
	offsets: Record<string, number>;
}

export interface SyncModelOptions {
	/** Where the channels are heading; every change starts a new transition from where they are now. */
	scenario?: SyncScenario;
	/** How long a scenario change takes, ms. */
	duration?: number;
	/** Controlled mode: exact offsets by channel id, degrees. Overrides scenario and noise. */
	offsets?: Record<string, number>;
	/** The limit, degrees: past it a channel is out; past half of it, drifting. */
	threshold?: number;
	/** The offset scale runs from -range to +range degrees. */
	range?: number;
	/** Reference frequency, Hz (used for the ms readout and the scope). */
	frequency?: number;
	/** Seconds of offset history kept. */
	history?: number;
	/** Freeze on the current frame. */
	paused?: boolean;
	/** Scales how far the channels fan apart (targets and slip). 1 is the channels' own offsets;
	 *  2.5 pulls the scope traces into distinct waves. Read live. */
	spread?: number;
	/** Called when the stepped state changes: any channel's state, or the aggregate. */
	onStateChange?: (reading: SyncReading) => void;
	/** False: no clock runs (a part handed a model passes this to its own fallback). */
	enabled?: boolean;
}

export type ResolvedSyncChannel = Required<SyncChannel>;

/** One frame of the clock, handed to subscribers. */
export interface SyncFrame {
	/** Seconds, performance.now() / 1000. */
	t: number;
	/** Offsets by channel index, degrees in -180..180. */
	offsets: number[];
	/** Stepped state by channel index. */
	states: SyncState[];
	/** 0..1: how far into the "lost" scenario the channels are (tangles the scope). */
	loss: number;
	/** True when the offsets are controlled (no noise). */
	controlled: boolean;
	/** Per channel, oldest to newest, one sample every SYNC_STEP seconds. */
	history: Float32Array[];
}

export interface SyncModel {
	readonly channels: ResolvedSyncChannel[];
	readonly threshold: number;
	readonly range: number;
	readonly frequency: number;
	/** Seconds of history. */
	readonly history: number;
	readonly controlled: boolean;
	/** Live readings, reactive: refreshed a few times a second and on every state change. */
	readonly reading: SyncReading;
	/** Every frame; called at once with the latest frame if there is one. */
	subscribe: (fn: (frame: SyncFrame) => void) => () => void;
	/** Run the clock only while at least one observed element is on screen. */
	observe: (el: Element | null) => () => void;
}

/** What a part takes: a shared model, or channels and model options to run its own. */
export interface SyncSourceProps extends Omit<SyncModelOptions, 'enabled'> {
	/** A model from `createSyncModel`, shared with other parts. When set, `channels` and the model options are ignored. */
	model?: SyncModel;
	/** Channels for the part's own model when no model is passed. */
	channels?: SyncChannel[];
}

/** The `class`, `ariaLabel` and svg attributes shared by the drawn parts. */
export type SyncSvgProps = Omit<HTMLAttributes<SVGSVGElement>, 'children'> & { class?: string };

export interface EvaSyncBlockProps
	extends Omit<SyncModelOptions, 'enabled'>, Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	channels: SyncChannel[];
	/** Title plate; null hides it. */
	title?: string | null;
	titleJp?: string | null;
	/** Shown beside the title, e.g. the unit or system being watched; null hides it. */
	source?: string | null;
	/** Line under the source; defaults to "{n} CH · REF {f} Hz · LIMIT ±{threshold}°"; null hides it. */
	meta?: string | null;
	showHeader?: boolean;
	/** The IN PHASE / PHASE DRIFT / OUT OF PHASE plate in the header. */
	showStatus?: boolean;
	/** The scope's alarm plate (over its top left while a channel is out); null hides it. */
	scopeAlarm?: string | null;
	scopeAlarmJp?: string | null;
	showReadouts?: boolean;
	showPlot?: boolean;
	showScope?: boolean;
	showStrips?: boolean;
}
