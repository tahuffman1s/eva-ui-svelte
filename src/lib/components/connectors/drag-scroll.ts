const THRESHOLD = 5;

/** Attachment: drag sideways with a mouse to scroll. A drag never counts as a click. */
export function dragScroll(node: HTMLElement) {
	const abort = new AbortController();
	const { signal } = abort;
	let drag: { x: number; left: number; moved: boolean } | null = null;
	let swallowClick = false;

	function end() {
		if (drag?.moved) swallowClick = true;
		drag = null;
		node.removeAttribute('data-dragging');
	}

	node.addEventListener(
		'pointerdown',
		(event) => {
			if (event.pointerType !== 'mouse' || event.button !== 0) return;
			swallowClick = false;
			drag = { x: event.clientX, left: node.scrollLeft, moved: false };
		},
		{ signal }
	);
	node.addEventListener(
		'pointermove',
		(event) => {
			if (!drag) return;
			const dx = event.clientX - drag.x;
			if (!drag.moved && Math.abs(dx) < THRESHOLD) return;
			drag.moved = true;
			node.setAttribute('data-dragging', '');
			node.scrollLeft = drag.left - dx;
		},
		{ signal }
	);
	node.addEventListener('pointerup', end, { signal });
	node.addEventListener('pointerleave', end, { signal });
	node.addEventListener(
		'click',
		(event) => {
			if (!swallowClick) return;
			swallowClick = false;
			event.preventDefault();
			event.stopPropagation();
		},
		{ signal, capture: true }
	);
	return () => abort.abort();
}
