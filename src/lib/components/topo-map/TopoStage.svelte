<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { HudRefs } from './hud.js';
	import { createTopoScene } from './scene.js';
	import TopoHud from './TopoHud.svelte';
	import type { TopoModel } from './model.svelte.js';

	let { model, children }: { model: TopoModel; children?: Snippet } = $props();

	const hud = new HudRefs();
	let failed = $state(false);
	const height = $derived(model.props.height ?? 520);

	function mountScene(canvas: HTMLCanvasElement) {
		let scene: ReturnType<typeof createTopoScene>;
		try {
			scene = untrack(() => createTopoScene(canvas, canvas.parentElement!, model, hud));
		} catch {
			failed = true;
			return;
		}
		const sync = (update: () => void) => {
			$effect(() => {
				update();
				scene.wake();
			});
		};
		sync(scene.terrain.build);
		sync(scene.terrain.bakeZones);
		sync(scene.terrain.applyStyle);
		sync(scene.layers.build);
		sync(scene.overlay.build);
		sync(() => scene.setBackground(model.skin.bg));
		sync(() => model.frameCamera());
		// Only the HUD or the loop reads these, so ask for a frame when they change.
		sync(() => {
			void [model.displayedMarker, model.showLabels, model.showMarkers, model.hasFloatingControls];
			void [model.props.autoRotate, model.props.elevationRuler, model.props.telemetry];
		});
		return scene.dispose;
	}

	let pointer: { id: number; pan: boolean; moved: boolean; downX: number; downY: number } | null =
		null;
	let last = { x: 0, y: 0 };

	function onpointerdown(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (!model.interactive || (event.button !== 0 && event.button !== 2)) return;
		if ((event.target as Element).closest('button')) return;
		pointer = {
			id: event.pointerId,
			pan: event.button === 2 || event.shiftKey,
			moved: false,
			downX: event.clientX,
			downY: event.clientY
		};
		last = { x: event.clientX, y: event.clientY };
		model.camera.dragging = true;
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function onpointermove(event: PointerEvent) {
		if (!pointer || event.pointerId !== pointer.id) return;
		const dx = event.clientX - last.x;
		const dy = event.clientY - last.y;
		last = { x: event.clientX, y: event.clientY };
		if (Math.hypot(event.clientX - pointer.downX, event.clientY - pointer.downY) > 4) {
			pointer.moved = true;
		}
		if (pointer.pan) model.camera.pan(dx, dy, model.size.h, model.bounds());
		else model.camera.orbit(dx, dy, model.bounds());
		model.wake();
	}

	function onpointerup(event: PointerEvent) {
		if (!pointer || event.pointerId !== pointer.id) return;
		const clicked = event.type === 'pointerup' && event.button === 0 && !pointer.moved;
		pointer = null;
		model.camera.dragging = false;
		if (clicked && model.pinnedMarkerId) model.selectMarker(null);
	}

	// Attached by hand because zooming has to cancel the browser's own zoom.
	function wheelZoom(stage: HTMLElement) {
		const onWheel = (event: WheelEvent) => {
			if (!model.interactive || !(event.ctrlKey || event.metaKey)) return;
			event.preventDefault();
			model.camera.wheel(event.deltaY, model.bounds());
			model.wake();
		};
		stage.addEventListener('wheel', onWheel, { passive: false });
		return () => {
			stage.removeEventListener('wheel', onWheel);
			model.camera.dragging = false;
		};
	}
</script>

<!-- Dragging only adds to the view and zoom buttons, which do the same by keyboard. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="eu-tm-stage"
	style:height={model.isFullscreen
		? undefined
		: typeof height === 'number'
			? `${height}px`
			: height}
	{onpointerdown}
	{onpointermove}
	{onpointerup}
	onpointercancel={onpointerup}
	oncontextmenu={(event) => model.interactive && event.preventDefault()}
	{@attach wheelZoom}
>
	{#if failed}
		<div class="eu-tm-fallback">
			<div>
				<p>WEBGL UNAVAILABLE</p>
				{#if model.showMarkers && model.markers.length > 0}
					<ul>
						{#each model.markers as marker (marker.id)}
							<li>{marker.label} · {model.metaOf(marker)}</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	{:else}
		<canvas class="eu-tm-canvas" data-bloom="" aria-hidden="true" {@attach mountScene}></canvas>
	{/if}
	{@render children?.()}
	<TopoHud {model} {hud} {failed} />
</div>

<style>
	p,
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		text-align: center;
	}
	ul {
		margin-top: 16px;
		font-weight: 400;
		line-height: 1.8;
		letter-spacing: 0.04em;
	}
</style>
