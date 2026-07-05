# Agent Guide

## Project

Mabuh AI Server is a Node.js 20 Express API for the Mabuh app. It provides:

- `GET /` public landing page.
- `GET /privacy` public privacy policy.
- `GET /health` and `GET /ready` operational checks.
- `POST /chat` authenticated emotional support chat backed by Mistral.
- `POST /achievements/card` authenticated achievement card rendering.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Required environment values for realistic local runs:

- `MISTRAL_API_KEY`
- `SUPABASE_URL`

Production must not use wildcard CORS or unsafe proxy trust. See
`src/config.js` for validation rules.

## Commands

```bash
npm run dev
npm start
npm test
```

Use `npm test` before handing off changes. Tests use the built-in Node test
runner and do not require a separate test framework.

## Code Map

- `src/app.js` composes middleware and routes.
- `src/server.js` loads config, creates service clients, and starts HTTP.
- `src/routes/` contains route handlers and routers.
- `src/middleware/` contains cross-cutting request handling.
- `src/services/` contains external service adapters.
- `test/` mirrors behavior with focused Node tests.

## Working Rules

- Keep changes small and aligned with existing route/module patterns.
- Do not log bearer tokens, chat request bodies, or rendered image bytes.
- Preserve `Cache-Control: no-store` on sensitive API responses.
- Keep public HTML pages dependency-free unless a real build step is added.
- Prefer focused tests for request parsing, route behavior, and error shape.
- Do not commit `.env` or secrets.

## Installed Skills

The command `npx skills add Leonxlnx/taste-skill` was run for this repo. It
installed skills into `.agents/skills/` and created `skills-lock.json`. Restart
Codex or any agent runtime that needs to discover those skills automatically.

<!-- ASTRYX:START -->
Astryx v0.1.3 · 149 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in your app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — discover, don't guess. Before writing UI:
1. `astryx build "<idea>"` — START HERE: returns a kit (closest [page] + [block]s + [component]s). No args = full playbook.
2. `astryx template <name> [--skeleton]` — scaffold the [page]/[block]s it named, or study their layout. Templates are reference code.
3. `astryx component <Name>` — props + examples for every component you use.

RULES:
- No <div> — components do all layout/spacing. Full page → AppShell; sidebar nav → SideNav.
- Frame first: pick the shell (AppShell / Layout+LayoutPanel) and budget regions in px BEFORE writing content (`astryx docs layout`).
- Dense data = rows (Table, List/Item) edge-to-edge — never Card-wrapped list items. Card = dashboard widgets, galleries, settings groups only.
- Status → StatusDot/Token; Badge only for counts and enumerated states, never decoration.
- Custom styling: component props first; else style/className with tokens — var(--color-*|--spacing-*|--radius-*). No raw hex/px. (No StyleX/Tailwind compiler here — don't use xstyle/utility classes.)
- Tokens for every value (`astryx docs tokens`). Brand/accent via `astryx theme` — never override --color-* in :root.

MORE CLI:
  search "<query>"   find any component / hook / doc / template / block
  component --list   149 components by category
  template --list    page + block recipes
  docs <topic>       color, elevation, icons, illustrations, layout, migration, motion, principles, shape, spacing, styling, theme, tokens, typography
  swizzle <Name>     eject component source for deep customization
  upgrade --apply    run after any @astryxdesign/core bump
<!-- ASTRYX:END -->
