---
"@edmi-ui/registry-react": patch
"@edmi-ui/registry-vue": patch
"@edmi-ui/registry-svelte": patch
---

Split two oversized sources into cohesive modules without changing behaviour or the public API. React `ai-prompt-input` now installs several files under `components/ai/prompt-input/` (the import path `@/components/ai/prompt-input` is unchanged; a stale single `components/ai/prompt-input.tsx` from an earlier install should be deleted after re-adding). Vue and Svelte `message-scroller` move their scroll maths and types into separate files in the same folder.
