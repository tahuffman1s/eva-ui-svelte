/** Whether a page address asks to start with the layer off: `?post=0` or `?post=off`. */
export function startsOff(search: string): boolean {
	const value = new URLSearchParams(search).get('post');
	return value === '0' || value === 'off';
}

const isTyping = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Whether a key press is the plain `P` shortcut, and not typing. */
export const isToggleKey = (event: KeyboardEvent) =>
	event.key.toLowerCase() === 'p' &&
	!(event.metaKey || event.ctrlKey || event.altKey || event.repeat) &&
	!isTyping(event.target);
