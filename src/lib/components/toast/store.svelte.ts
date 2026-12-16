import type { ToastItem, ToastOptions } from './types.js';

let nextId = 1;

export const toasts = $state<{ items: ToastItem[] }>({ items: [] });

/** Shows a toast in any mounted EvaToaster. Returns its id. */
export function toast(message: string, options: ToastOptions = {}): number {
	const variant = options.variant ?? 'amber';
	const item: ToastItem = {
		id: nextId++,
		message,
		jp: options.jp,
		variant,
		duration: options.duration ?? 5000,
		role: options.role ?? (variant === 'emergency' ? 'alert' : 'status')
	};
	toasts.items.unshift(item);
	return item.id;
}

toast.dismiss = (id?: number) => {
	toasts.items = id === undefined ? [] : toasts.items.filter((item) => item.id !== id);
};
