/** Anchor for a heading: "The three themes" becomes "the-three-themes". */
export const slugify = (text: string) =>
	text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
