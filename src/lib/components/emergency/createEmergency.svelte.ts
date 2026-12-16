import type { EmergencyOptions, EvaEmergencyProps } from './types.js';

/**
 * Raise the takeover from anywhere in a component:
 *
 *   const alarm = createEmergency();
 *   <button onclick={() => alarm.raise({ code: 'K4-ALM-0712' })}>RAISE</button>
 *   <EvaEmergency {...alarm.props} />
 */
export function createEmergency(defaults: EmergencyOptions = {}) {
	let open = $state(false);
	let extra = $state.raw<EmergencyOptions>({});
	return {
		get open() {
			return open;
		},
		raise(options: EmergencyOptions = {}) {
			extra = options;
			open = true;
		},
		clear() {
			open = false;
		},
		get props(): EvaEmergencyProps {
			return {
				...defaults,
				...extra,
				open,
				onOpenChange: (next: boolean) => (open = next)
			};
		}
	};
}
