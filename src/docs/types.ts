export interface PropDoc {
	name: string;
	type: string;
	default?: string;
	text: string;
}

/** One library page. Lives at src/docs/<slug>/doc.ts and is discovered automatically. */
export interface ComponentDoc {
	title: string;
	/** Japanese label from the upstream index. */
	jp: string;
	group:
		| 'Controls'
		| 'Overlays'
		| 'Display'
		| 'Gauges'
		| 'Charts'
		| 'Alarms'
		| 'Instruments'
		| 'Maps'
		| 'Blocks'
		| 'Effects';
	/** What it is for, in one or two sentences. */
	description: string;
	/** Packages the user installs besides eva-ui-svelte. */
	peers?: string[];
	/** Example files beside doc.ts, without .svelte. The first is the main preview. */
	examples: { file: string; title: string; text?: string }[];
	/** One table per exported component. */
	api: { component: string; props: PropDoc[] }[];
}
