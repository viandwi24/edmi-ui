---
"@edmi-ui/registry-react": minor
"@edmi-ui/registry-vue": minor
"@edmi-ui/registry-svelte": minor
---

Accessibility fixes found by the automated axe run.

- `slider`: `aria-label` is now forwarded to every thumb (`"<label> 1"`, `"<label> 2"` for ranges), so thumbs have an accessible name.
- `item`: `ItemGroup` uses `role="group"` (was `role="list"`, which requires `listitem` children that `Item` does not render).
- `command`: `CommandSeparator` is presentational inside the listbox; Vue `CommandList` gets a default `aria-label`; Svelte `CommandList` wraps its content in the Bits `Viewport` so the input's `aria-controls` resolves.
- `stat-tile`: the segmented meter is named after the tile label (override with `meter["aria-label"]`).
- `data-table`: the rows-per-page select has an accessible name.
- `ai-prompt-input`: the action menu trigger has a default `aria-label`; `ai-code-block`: the language selector trigger has a default `aria-label` (both overridable).
- `ai-file-tree`: folder and file items now sit inside valid `tree` / `group` roles.
- `ai-chain-of-thought` (React): header and content share one collapsible root, so `aria-controls` points at a real element.
- `ai-attachments` (Svelte): the hover-card trigger no longer adds `role="button"` around an attachment that holds a remove button.
- `scroll-area` (Svelte) and `ticker-strip`: scrollable regions are keyboard focusable.
- `chart` (Vue): `componentToString` no longer consumes a Vue id on the client only, which caused hydration mismatches between the server and client chart ids.
