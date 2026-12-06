# Contributing to Edmi UI

Thanks for helping. Edmi UI builds three shadcn-compatible registries (React, Vue, Svelte) from one manifest.

## Prerequisites

- [Bun](https://bun.sh) 1.4 or newer. Bun is the only package manager and runtime for **developing this repo** (no Node, npm, pnpm or yarn needed). People *using* Edmi UI can use any package manager.
- Git and a GitHub account.

## Setup

```bash
git clone https://github.com/<your-username>/edmi-ui.git   # your fork
cd edmi-ui
bun install
bun run dev        # docs site at http://localhost:4321/edmi-ui
```

## Repo map

- `packages/tokens`: published tokens, Tailwind theme and class recipes.
- `packages/{react,vue,svelte}`: private registry sources (users get files through the shadcn CLIs).
- `packages/registry-{react,vue,svelte}`: publish wrappers for the built registries (generated).
- `registry.manifest/`: the single source of truth for items; `bun run gen` writes each port's `registry.json`.
- `apps/docs`: Astro and Starlight docs and live demos. `scripts/`: generators, matrix checks, smoke tests.
- `examples/*`: example apps, see the note below.

## Adding or changing a component

Every component lives in all three ports with the same props, anatomy and class recipes. Change React first, then mirror it in Vue and Svelte, update the manifest, demos and docs page. Per-port conventions are in [packages/react](packages/react/CONTRIBUTING.md), [packages/vue](packages/vue/CONTRIBUTING.md) and [packages/svelte](packages/svelte/CONTRIBUTING.md). The full playbook (7.1 add a component, 7.2 modify one) and the decisions log are in [AGENTS.md](AGENTS.md).

## Checks before opening a PR

```bash
bun run gen:strict
bun run typecheck
bun run lint
bun test
bash scripts/smoke/<react|vue|svelte>.sh   # if registry code changed
```

CI runs these plus the registry build, docs build and all smoke tests.

## Changesets

Every user-visible change needs a changeset: `bunx changeset`. Name `@edmi-ui/tokens` and/or the affected `@edmi-ui/registry-<fw>` packages (they share one version). Do not name only the private packages (`@edmi-ui/react`, `vue`, `svelte`, `docs`, `example-*`); such a changeset is never released.

- **patch**: styling fix inside a component, docs, a variant that only adds a value.
- **minor**: new component, token, prop or variant.
- **major**: removed or renamed token, prop or variant, breaking default look. While on 0.x, minor may be breaking.

## Commit style

Conventional messages, for example `feat(react/forms-text): select`, `fix(vue/display): card padding`, `docs: clarify install`. One component per commit.

## Proposing design changes

Design is decided by the maintainers. If you want a different look, tokens, variants or elevation behavior, open a **design proposal** issue (problem, proposal with light and dark screenshots, impact on all three ports). Accepted designs are implemented by the maintainers; pull requests that restyle components without an accepted proposal will be closed. Bug fixes that restore the documented behavior are welcome without a proposal. Read the public [Rules](https://viandwi24.github.io/edmi-ui/getting-started/rules/), [Elevation](https://viandwi24.github.io/edmi-ui/getting-started/elevation/) and [Theming](https://viandwi24.github.io/edmi-ui/getting-started/theming/) pages first.

## About `examples/*`

The example apps contain copies of the registry files installed through the shadcn CLIs. This is intentional, so the StackBlitz links run as a real consumer project. Do not edit the installed files by hand; regenerate them with `bash scripts/reinstall-examples.sh`.

## Conduct and governance

See the [Code of Conduct](CODE_OF_CONDUCT.md) and [GOVERNANCE.md](GOVERNANCE.md). Releases: [RELEASING.md](RELEASING.md).

## End-to-end tests (Playwright)

`tests/e2e` runs against the **built** docs site (`apps/docs/dist`, served under `/edmi-ui/`): every component docs page in React, Vue and Svelte (no console/page errors, axe `wcag2a`/`wcag2aa` on the demo previews; `color-contrast` is off for now) and every example render route.

```bash
bun run build:registry && bun run --filter @edmi-ui/docs build   # once, and after changes
bunx playwright install chromium                                  # once
bun run test:e2e                                                  # report in tests/e2e/.report
```

Known debt lives in `tests/e2e/known-violations.ts` (rule, route, reason); fix and remove entries rather than adding new ones. Visual regression snapshots are intentionally not part of CI (OS-dependent); a local opt-in may come later.
