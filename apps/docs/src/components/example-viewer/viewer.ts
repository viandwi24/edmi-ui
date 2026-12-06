type State = { mode: string; base: string; theme: string; radius: string };

for (const root of document.querySelectorAll<HTMLElement>("[data-example]")) {
	// Move the toolbar into the floating docs header (its panels are positioned against the header).
	const bar = root.querySelector<HTMLElement>("[data-bar]")!;
	const slot = document.querySelector<HTMLElement>("[data-header-slot]");
	if (slot) slot.append(bar);
	// everything below is looked up document-wide because the bar no longer lives inside `root`
	const q = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
	const qa = <T extends HTMLElement>(s: string) => [
		...document.querySelectorAll<T>(s),
	];
	const html = document.documentElement;
	const iframe = q<HTMLIFrameElement>("[data-iframe]");
	const frame = q("[data-frame]");
	const stage = q("[data-stage]");
	const open = q<HTMLAnchorElement>("[data-open]");
	const supported = (root.dataset.frameworks ?? "react").split(" ");
	const renderBase = root.dataset.renderBase!;

	const state: State = {
		mode:
			root.dataset.defaultMode ??
			(html.classList.contains("dark") ? "dark" : "light"),
		base: root.dataset.defaultBase ?? "stone",
		theme: root.dataset.defaultTheme ?? "green",
		radius: "0.625",
	};

	// ---- panels: menu / theme / info (popovers under the bar) and code (drawer over the preview). One open at a time.
	const panels = ["menu", "theme", "info", "code"];
	const panel = (id: string) =>
		document.querySelector<HTMLElement>(`[data-panel="${id}"]`)!;
	const setPanel = (id: string | null) => {
		for (const p of panels) {
			const on = p === id;
			panel(p).hidden = !on;
			for (const t of qa(`[data-panel-toggle="${p}"]`))
				t.setAttribute("aria-expanded", String(on));
		}
	};
	const openPanel = () => panels.find((p) => !panel(p).hidden) ?? null;
	for (const t of qa("[data-panel-toggle]"))
		t.addEventListener("click", (e) => {
			e.stopPropagation();
			const id = t.dataset.panelToggle!;
			setPanel(openPanel() === id ? null : id);
		});
	// clicks inside the viewer's own popovers keep them open; elsewhere (not the preview iframe: focus) closes tools/info
	document.addEventListener("click", (e) => {
		const target = e.target as Node;
		const cur = openPanel();
		if (!cur || cur === "code") return;
		if (!panel(cur).contains(target)) setPanel(null);
	});
	window.addEventListener("blur", () => {
		// focus moved into the iframe (a click inside the preview)
		if (
			document.activeElement === iframe &&
			openPanel() &&
			openPanel() !== "code"
		)
			setPanel(null);
	});
	setPanel(null);

	// ---- hide / show the top bar (not persisted); Esc closes a panel first, then restores the bar
	const setChrome = (hidden: boolean) => {
		if (hidden) {
			setPanel(null);
			html.dataset.exChrome = "hidden";
		} else delete html.dataset.exChrome;
		measure();
	};
	q("[data-chrome-hide]").addEventListener("click", () => setChrome(true));
	q("[data-chrome-show]").addEventListener("click", () => setChrome(false));
	document.addEventListener("keydown", (e) => {
		if (e.key !== "Escape") return;
		if (openPanel()) {
			setPanel(null);
			e.preventDefault();
		} else if (html.dataset.exChrome === "hidden") {
			setChrome(false);
			e.preventDefault();
		}
	});
	// the stage starts below the floating bar, whatever height it wraps to
	const header = document.querySelector<HTMLElement>("header.header");
	const measure = () => {
		const hidden = html.dataset.exChrome === "hidden";
		root.style.setProperty(
			"--ex-top",
			hidden || !header
				? "0.5rem"
				: `${Math.round(header.getBoundingClientRect().bottom + 8)}px`,
		);
	};
	if (header) new ResizeObserver(measure).observe(header);
	window.addEventListener("resize", measure);
	measure();

	// ---- code file tabs
	for (const tab of qa("[data-file-tab]")) {
		tab.addEventListener("click", () => {
			const [fw] = tab.dataset.fileTab!.split(":");
			for (const t of qa(`[data-file-tab^="${fw}:"]`))
				t.setAttribute("aria-selected", String(t === tab));
			for (const f of qa(`[data-file^="${fw}:"]`))
				f.hidden = f.dataset.file !== tab.dataset.fileTab;
		});
	}

	// ---- iframe: framework picks the route, the knobs travel as query + postMessage
	const fw = () => {
		const cur = html.dataset.fw ?? "react";
		return supported.includes(cur) ? cur : supported[0];
	};
	const query = () => new URLSearchParams({ ...state }).toString();
	const post = () =>
		iframe.contentWindow?.postMessage(
			{ type: "edmi-example", state: { ...state } },
			"*",
		);
	let loadedFw = "";
	const load = () => {
		const f = fw();
		open.href = `${renderBase}/${f}/?${query()}`;
		if (f === loadedFw) return;
		loadedFw = f;
		iframe.src = `${renderBase}/${f}/?${query()}`;
	};
	iframe.addEventListener("load", post);
	window.addEventListener("message", (e) => {
		if (
			e.source === iframe.contentWindow &&
			e.data?.type === "edmi-example-ready"
		)
			post();
	});
	window.addEventListener("edmi-framework", () => load());
	new MutationObserver(load).observe(html, {
		attributes: true,
		attributeFilter: ["data-fw"],
	});

	// ---- knobs
	const paintKnobs = () => {
		for (const s of qa<HTMLSelectElement>("[data-knob-select]"))
			s.value = state[s.dataset.knobSelect as keyof State];
		for (const b of qa("[data-mode-toggle]")) b.dataset.mode = state.mode;
	};
	const changed = () => {
		paintKnobs();
		post();
		open.href = `${renderBase}/${fw()}/?${query()}`;
	};
	for (const b of qa("[data-mode-toggle]"))
		b.addEventListener("click", () => {
			state.mode = state.mode === "dark" ? "light" : "dark";
			changed();
		});
	// menu entries: close the menu (or hand over to another popover) after use
	for (const [sel, next] of [
		["[data-open-info]", "info"],
		["[data-open-theme]", "theme"],
	] as const)
		q(sel).addEventListener("click", (e) => {
			e.stopPropagation();
			setPanel(next);
		});
	q("[data-open]").addEventListener("click", () => setPanel(null));
	for (const s of qa<HTMLSelectElement>("[data-knob-select]"))
		s.addEventListener("change", () => {
			state[s.dataset.knobSelect as keyof State] = s.value;
			changed();
		});
	paintKnobs();

	// ---- viewport presets, zoom and drag handle. The frame's VISUAL width is `preset * zoom` (or 100% / dragged);
	// the iframe keeps the logical width `visual / zoom` through the CSS var --z, so breakpoints follow the preset.
	const ZOOMS = [0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5];
	let zoom = 1;
	let preset: number | null = null; // null = responsive (100% of the stage) or a dragged width
	let dragged: number | null = null;
	const zoomLabel = q("[data-zoom-label]");
	const zoomBtn = (k: string) => q<HTMLButtonElement>(`[data-zoom="${k}"]`);
	const readout = () => {
		// the drag handle only makes sense while the frame is narrower than the stage
		if (frame.offsetWidth < stage.clientWidth - 40) root.dataset.limited = "";
		else delete root.dataset.limited;
	};
	const applyWidth = () => {
		frame.style.setProperty("--z", String(zoom));
		if (preset !== null) {
			frame.style.width = `${Math.round(preset * zoom) + 2}px`; // + the 1px frame border
			frame.style.maxWidth = "none"; // zoomed presets may scroll the stage instead of changing the logical width
		} else if (dragged !== null) {
			frame.style.width = `${dragged}px`;
			frame.style.maxWidth = "100%";
		} else {
			frame.style.width = "100%";
			frame.style.maxWidth = "100%";
		}
		zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
		zoomBtn("out").disabled = zoom <= ZOOMS[0];
		zoomBtn("in").disabled = zoom >= ZOOMS[ZOOMS.length - 1];
		readout();
	};
	const setZoom = (z: number) => {
		zoom = z;
		applyWidth();
	};
	const stepZoom = (dir: 1 | -1) => {
		const i = ZOOMS.findIndex((v) => Math.abs(v - zoom) < 0.001);
		setZoom(ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, i + dir))]);
	};
	zoomBtn("out").addEventListener("click", () => stepZoom(-1));
	zoomBtn("in").addEventListener("click", () => stepZoom(1));
	// Ctrl/Cmd + = / - / 0 zoom the preview (the browser's own zoom is replaced on this page)
	document.addEventListener("keydown", (e) => {
		if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
		if (e.key === "=" || e.key === "+") stepZoom(1);
		else if (e.key === "-") stepZoom(-1);
		else if (e.key === "0") setZoom(1);
		else return;
		e.preventDefault();
	});

	for (const b of qa("[data-viewport]"))
		b.addEventListener("click", () => {
			const v = b.dataset.viewport!;
			preset = /^\d+(\.\d+)?$/.test(v) ? Number(v) : null;
			dragged = null;
			for (const o of qa("[data-viewport]"))
				o.setAttribute("aria-pressed", String(o === b));
			applyWidth();
		});
	document
		.querySelector("[data-viewport='100%']")
		?.setAttribute("aria-pressed", "true");
	const handle = q("[data-handle]");
	handle.addEventListener("pointerdown", (e) => {
		e.preventDefault();
		handle.setPointerCapture(e.pointerId);
		const startX = e.clientX;
		const startW = frame.getBoundingClientRect().width;
		const max = stage.clientWidth - 16;
		root.dataset.dragging = "";
		for (const o of qa("[data-viewport]")) o.removeAttribute("aria-pressed");
		const move = (ev: PointerEvent) => {
			preset = null;
			dragged = Math.round(
				Math.max(280, Math.min(max, startW + (ev.clientX - startX) * 2)),
			);
			applyWidth();
		};
		const up = () => {
			delete root.dataset.dragging;
			handle.removeEventListener("pointermove", move);
			handle.removeEventListener("pointerup", up);
			handle.removeEventListener("pointercancel", up);
		};
		handle.addEventListener("pointermove", move);
		handle.addEventListener("pointerup", up);
		handle.addEventListener("pointercancel", up);
	});
	new ResizeObserver(readout).observe(frame);
	applyWidth();
	window.addEventListener("pagehide", () => delete html.dataset.exChrome);
	load();
}
