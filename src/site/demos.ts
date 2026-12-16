import type { Component } from 'svelte';

const demos = import.meta.glob<Component>('../docs/*/*.svelte', { import: 'default' });

/** Loads one example. Undefined when the file does not exist. */
export const loadDemo = (slug: string, file: string) => demos[`../docs/${slug}/${file}.svelte`]?.();
