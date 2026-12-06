---
"@edmi-ui/registry-svelte": minor
"@edmi-ui/registry-react": patch
"@edmi-ui/registry-vue": patch
---

Svelte parity with React/Vue: `Resizable` parts renamed to `Panel`/`PanelGroup` with `resizable-panel(-group)` data-slots (the old `Pane`/`PaneGroup` names stay as deprecated aliases), `DatePicker`/`DateRangePicker` gain `defaultValue`, `onValueChange` and a bindable `ref`, `JoinPanel` gains `defaultAmount`/`defaultTab`, `DataTable` uses the default control height and a bindable `ref`, `Chart` exports `ChartLegend`/`ChartLegendContent`, every AI root part exposes a bindable `ref`, and `Input`/`Textarea`/`Separator` no longer expose a `data-slot` prop. The date pickers set `data-slot="date-picker"` / `"date-range-picker"` in all three ports (React gets `"use client"`), and the tooltip arrow position is aligned across ports.
