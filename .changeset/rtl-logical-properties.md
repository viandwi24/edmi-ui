---
"@edmi-ui/registry-react": minor
"@edmi-ui/registry-vue": minor
"@edmi-ui/registry-svelte": minor
---

Components are direction-aware: physical left/right utilities were replaced by logical ones (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`, `rounded-s`/`rounded-e`, `border-s`/`border-e`) and directional icons flip under `dir="rtl"`. Left-to-right rendering is unchanged; side-driven placement (Sheet, Drawer, Sidebar, popovers) stays physical.
