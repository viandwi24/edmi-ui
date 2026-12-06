import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { manifest } from "../registry.manifest/index.ts";
import { FRAMEWORKS } from "../registry.manifest/types.ts";

/**
 * Cross-port parity guard: every item that ships in all three ports must expose the same set of
 * `data-slot` values (string scan of the item's registry files, no bundling). A slot present in only
 * some ports must be listed below with a reason.
 */

type Allow = Record<string, { slots: string[]; reason: string }>;

/** Intentional differences between primitive libraries (Base UI vs Reka UI vs Bits UI). */
const ACCEPTED: Allow = {
	badge: {
		slots: ["badge"],
		reason:
			"React renders the slot through useRender props, scan sees a variable",
	},
	"button-group": {
		slots: ["button-group-text"],
		reason: "React passes the slot via useRender props",
	},
	select: {
		slots: ["select", "select-item-text", "select-group-heading"],
		reason: "Base UI Select has no ItemText/GroupLabel split like Reka/Bits",
	},
	combobox: {
		slots: [
			"combobox-value",
			"input-group-button",
			"combobox-list",
			"combobox-collection",
			"combobox",
			"combobox-anchor",
			"input-group-control",
			"combobox-item-indicator",
			"combobox-viewport",
		],
		reason:
			"Base UI Combobox anatomy differs from Reka/Bits (Collection/Value vs Anchor/Viewport)",
	},
	calendar: {
		slots: [
			"calendar-header",
			"calendar-heading",
			"calendar-prev-button",
			"calendar-next-button",
			"calendar-grid",
			"calendar-cell",
			"calendar-cell-trigger",
			"calendar-day",
		],
		reason:
			"React uses react-day-picker, Vue/Svelte use Reka/Bits Calendar parts",
	},
	item: {
		slots: ["item"],
		reason: "React passes the slot via useRender props",
	},
	attachment: {
		slots: ["attachment-trigger"],
		reason: "Vue-only trigger wrapper",
	},
	popover: {
		slots: ["popover", "popover-anchor", "popover-close"],
		reason: "Root parts differ between Base UI, Reka and Bits",
	},
	dialog: {
		slots: ["dialog", "dialog-portal"],
		reason: "Root/Portal slot exposed differently per primitive",
	},
	"alert-dialog": {
		slots: ["alert-dialog", "alert-dialog-portal"],
		reason: "Root/Portal slot exposed differently per primitive",
	},
	sheet: {
		slots: ["sheet", "sheet-portal"],
		reason: "Root/Portal slot exposed differently per primitive",
	},
	drawer: {
		slots: ["drawer", "drawer-portal", "drawer-viewport"],
		reason: "Base UI Drawer vs Reka/vaul-svelte anatomy",
	},
	tooltip: {
		slots: ["tooltip-provider", "tooltip"],
		reason: "Provider/Root slot exposed differently per primitive",
	},
	"hover-card": {
		slots: ["hover-card", "hover-card-portal"],
		reason: "Root/Portal slot exposed differently per primitive",
	},
	breadcrumb: {
		slots: ["breadcrumb-link"],
		reason: "React passes the slot via useRender props",
	},
	pagination: {
		slots: [
			"pagination-link",
			"pagination-first",
			"pagination-last",
			"pagination-next",
			"pagination-previous",
		],
		reason:
			"Link variants are one component in React/Svelte, separate parts in Vue",
	},
	"dropdown-menu": {
		slots: [
			"dropdown-menu",
			"dropdown-menu-portal",
			"dropdown-menu-sub",
			"dropdown-menu-checkbox-item-indicator",
			"dropdown-menu-radio-item-indicator",
			"dropdown-menu-checkbox-group",
			"dropdown-menu-group-heading",
		],
		reason: "Menu root/portal/indicator/group-label parts differ per primitive",
	},
	"context-menu": {
		slots: [
			"context-menu",
			"context-menu-portal",
			"context-menu-sub",
			"context-menu-group-heading",
		],
		reason: "Menu root/portal/group-label parts differ per primitive",
	},
	menubar: {
		slots: [
			"menubar-menu",
			"menubar-portal",
			"menubar-label",
			"menubar-sub",
			"menubar-group-heading",
		],
		reason: "Menu root/portal/group-label parts differ per primitive",
	},
	"navigation-menu": {
		slots: ["navigation-menu-viewport"],
		reason: "React renders the viewport inside the positioner",
	},
	command: {
		slots: ["command-group-heading"],
		reason: "cmdk group heading is rendered by the library in React/Svelte",
	},
	sidebar: {
		slots: [
			"sidebar-group-action",
			"sidebar-group-label",
			"sidebar-menu-action",
			"sidebar-menu-button",
			"sidebar-menu-sub-button",
		],
		reason: "React sets these slots through useRender props",
	},
	elevation: {
		slots: ["elevation-provider"],
		reason: "Vue renders the provider through Reka Primitive",
	},
	chart: {
		slots: ["chart-tooltip"],
		reason:
			"Recharts vs Unovis vs LayerChart render tooltips/legends differently",
	},
	bubble: {
		slots: ["bubble-content", "bubble-reaction"],
		reason: "React passes the slot via useRender props",
	},
	marker: {
		slots: ["marker"],
		reason: "React passes the slot via useRender props",
	},
	"ai-message": {
		slots: ["ai-message-branch-content"],
		reason: "Svelte renders branch content as a snippet",
	},
	"ai-jsx-preview": {
		slots: ["ai-jsx-preview-content"],
		reason: "Svelte renders content through the sandboxed parser snippet",
	},
};

/**
 * PENDING: real mismatches found by this test that other workers are fixing in wave 1. The lead
 * removes entries once the fixes land (stale entries here are not an error).
 */
const PENDING: Allow = {
	resizable: {
		slots: ["resizable-panel-group", "resizable-pane-group"],
		reason: "W3: Svelte uses pane-group, React/Vue panel-group",
	},
	"date-picker": {
		slots: ["date-picker", "date-range-picker"],
		reason: "W3: slots missing in Vue/Svelte",
	},
	sidebar: {
		slots: ["sidebar-gap", "sidebar-container"],
		reason: "W4: Vue lacks sidebar-gap/sidebar-container",
	},
	"ai-message": {
		slots: ["ai-message-response"],
		reason: "W4: React lacks ai-message-response",
	},
	"ai-code-block": {
		slots: ["ai-code-block-copy"],
		reason: "W4: React lacks ai-code-block-copy",
	},
	"ai-queue": {
		slots: ["ai-queue-item-image"],
		reason: "W4: React lacks ai-queue-item-image",
	},
	"ai-connection": {
		slots: ["ai-connection"],
		reason: "W4: React lacks ai-connection",
	},
	"ai-voice-selector": {
		slots: ["name", "accent", "age", "attributes", "description", "gender"].map(
			(s) => `ai-voice-selector-${s}`,
		),
		reason: "W4: React lacks these slots",
	},
};

const root = join(import.meta.dir, "..", "packages");
const SLOT = /data-slot=(?:"|\{?["'`])([^"'`{}$]+)/g;

function slotsOf(
	fw: string,
	item: (typeof manifest)[number],
): Set<string> | null {
	const entry = item.frameworks[fw as keyof typeof item.frameworks];
	if (!entry || entry.skip) return null;
	const out = new Set<string>();
	for (const f of entry.files ?? []) {
		const p = join(root, fw, f.path);
		if (!existsSync(p)) continue;
		for (const m of readFileSync(p, "utf8").matchAll(SLOT))
			out.add(m[1] as string);
	}
	return out;
}

test("data-slot sets match across React, Vue and Svelte", () => {
	const problems: string[] = [];
	const staleAccepted: string[] = [];
	for (const item of manifest) {
		const sets = FRAMEWORKS.map((fw) => slotsOf(fw, item));
		if (sets.some((s) => s === null)) continue;
		const all = new Set(sets.flatMap((s) => [...(s as Set<string>)]));
		const diff = [...all].filter(
			(x) => !sets.every((s) => (s as Set<string>).has(x)),
		);
		const allowed = new Set([
			...(ACCEPTED[item.name]?.slots ?? []),
			...(PENDING[item.name]?.slots ?? []),
		]);
		for (const slot of diff) {
			if (!allowed.has(slot)) {
				const where = FRAMEWORKS.filter((_, i) =>
					(sets[i] as Set<string>).has(slot),
				).join("+");
				problems.push(`${item.name}: data-slot="${slot}" only in ${where}`);
			}
		}
		for (const slot of ACCEPTED[item.name]?.slots ?? [])
			if (!diff.includes(slot)) staleAccepted.push(`${item.name}: ${slot}`);
	}
	expect(problems).toEqual([]);
	expect(staleAccepted).toEqual([]);
});
