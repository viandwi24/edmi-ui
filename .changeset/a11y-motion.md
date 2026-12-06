---
"@edmi-ui/registry-react": minor
"@edmi-ui/registry-vue": minor
"@edmi-ui/registry-svelte": minor
---

Accessibility: reduced motion and live regions. Every `animate-*` utility and every transform, opacity or height transition now has a `motion-reduce:` variant (stops or becomes instant), and the text shimmer stops sweeping under `prefers-reduced-motion`. `Shimmer` renders `role="status"` (new `live` prop, `false` opts out), `Reasoning` sets `aria-busy` and announces its state, tool state badges, test summary and terminal status are status regions, the terminal output is a labelled `log`, and collapsible task, queue and chain-of-thought content announces added items. The workflow canvas enables keyboard focus for nodes and edges and is a labelled `application` (nodes get a focus ring), `KanbanColumn` / `KanbanItem` render `group` / `list` / `listitem` semantics with focusable items, and the combobox trigger, clear and chip-remove buttons have accessible names.
