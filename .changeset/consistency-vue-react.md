---
"@edmi-ui/registry-vue": minor
"@edmi-ui/registry-react": patch
"@edmi-ui/registry-svelte": patch
---

Consistency pass across ports. Vue AI events are kebab-case: `SpeechInput` `transcriptionChange` -> `transcription-change`, `StackTrace` `filePathClick` -> `file-path-click`, `MessageBranch` `branchChange` -> `branch-change`, `Persona` `loadError` -> `load-error`. The duplicate state events are removed in favour of `v-model`: `StackTrace` `openChange` -> `v-model` (`update:modelValue`), `WebPreview` `urlChange` -> `v-model:url`, `consoleOpenChange` -> `v-model:console-open`. Vue `ComboboxAnchor` no longer hard-codes `w-[200px]` (set a width with `class`), Vue `Sidebar` gains the `sidebar-gap` / `sidebar-container` data-slots, and Vue `Reasoning` / `ChainOfThought` use the brain glyph like React. React AI parts gain the missing data-slots (`ai-message-response`, `ai-code-block-copy`, `ai-queue-item-image`, `ai-connection`, `ai-voice-selector-{accent,age,attributes,description,gender,name}`).

Registry: the `all` (and `edmi`) aggregate now has the same membership in every port: every non-AI item outside the Patterns category (previously Svelte `all` also pulled in every pattern, and React/Vue `all` skipped `data-table` / `date-picker`). Use `patterns` for the patterns. Dependency fixes: Vue/Svelte `menubar` list `elevation`, Vue `ai-prompt-input` lists `button`, unused `checkbox` (data-table), `ai-artifact-card` (ai-artifact-stack) and `elevation` (artifact, node, speech-input, suggestion where not imported) dependencies are dropped, and manifest titles are Title Case.
