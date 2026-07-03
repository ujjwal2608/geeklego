# Consuming a GeekLego fork (`ds-geekyants`) in a child app

> **Purpose:** end-to-end guide for taking a fork of GeekLego (`ds-geekyants`), re-branding it,
> and consuming it from a downstream ("child") application — covering the design system,
> the Token Editor, and `component-builder-v2`.
>
> **Status:** draft for developer cross-check. The "Known gap" section flags the one thing
> that is **not yet wired** in the fork and must be closed before the child app can import components.

---

## Mental model

Your fork is an **npm package** that ships two things:

1. **Compiled component JS** (`dist/index.js`) — the React components.
2. **A compiled CSS file** (`dist/geeklego.css`) — the design tokens, theming, and the Tailwind
   utility classes the components reference.

The child app installs the package, imports the CSS **once**, and imports components by name.
The **Token Editor edits the token *source* inside the fork** — it never touches the child app.

```
ds-geekyants (your fork)                          child-app
├── design-system/v2/*.css   ──build:css──┐
│     (Token Editor edits these)          ├──> dist/geeklego.css ──┐
├── components/v2/<Name>/     ──build──────┘     dist/index.js      │
│     (component-builder-v2 creates these)                         │
└── publish to npm / git ──────────────────────────────────────────┤
                                                                    ▼
                                              package.json: "@yourscope/ds-geekyants"
                                              app entry:   import "@yourscope/ds-geekyants/styles"
                                              components:   import { Button } from "@yourscope/ds-geekyants"
```

---

## 1. Branding + the Token Editor (controlling the design system)

**The Token Editor (`pnpm run dev`) edits the source CSS files in the fork, not the child app.**
It reads and writes `design-system/v2/` live (via the inline Vite plugin documented in `CLAUDE.md`).

Workflow:

1. In the fork, run `pnpm run dev` and open the Token Editor.
2. Edit **primitives** (your brand palette/scales — `--color-brand-900`, `--spacing-*`, `--radius-*`)
   and **semantics** (`--primary`, `--background`, `--border`, `--ring`, …).
   These write back to `design-system/v2/primitives.css` and `design-system/v2/semantics.css`.
3. Commit those CSS changes to your fork.
4. Run `pnpm run build:css` → compiles `design-system/v2/index.css` → `dist/geeklego.css`.
   **This compiled file is what the child app actually consumes.**

The child app **never runs the Token Editor**. To re-theme: re-edit tokens in the fork, rebuild,
bump the version, and `pnpm update` in the child app.

> **Theming ships for free.** Because semantics use `@theme inline`, overrides re-theme live.
> Dark mode (`.dark` / `[data-theme="dark"]`) is compiled into `dist/geeklego.css`, so the child
> app gets light/dark with no extra config or rebuild on its side.

---

## 2. Importing the design system + components into the child app

### A. Rename the package for your scope

In the fork's `package.json` (this repo currently ships as `@geeklego/ui` — rename it in your fork):

```jsonc
"name": "@geekyants/ds-geekyants",   // was "@geeklego/ui"
```

> The rest of this guide uses `@geekyants/ds-geekyants` in import examples to mean *your renamed
> fork*. Substitute whatever scope you publish under.

### B. Ship it

Two options:

- **npm / private registry (recommended):**
  ```bash
  pnpm build      # bundles dist/index.js (+ .cjs, .d.ts) and dist/geeklego.css
  pnpm publish    # to npm, a private registry, or GitHub Packages
  ```
- **Git dependency (fastest for internal use):** in the child app `package.json`:
  ```jsonc
  "dependencies": {
    "@geekyants/ds-geekyants": "github:GeekyAnts/ds-geekyants#main"
  }
  ```
  > ⚠️ A git dependency installs **source**, not `dist/`. Either commit `dist/` or add a
  > `prepare` script that runs `pnpm build` on install. **Publishing a real package is cleaner.**

### C. Import the CSS once (child app root, e.g. `main.tsx`)

```tsx
import "@geekyants/ds-geekyants/styles";   // resolves to dist/geeklego.css (the "./styles" export)
```

### D. Import components by name

```tsx
import { Button } from "@geekyants/ds-geekyants";

<Button variant="default" size="lg">Save</Button>
```

> The child app does **not** need Tailwind configured to *use* the components —
> `dist/geeklego.css` already contains the compiled utility classes the components reference.
> You'd only need Tailwind in the child app if **child-app code** writes its own utility classes.

---

## ✅ The barrel — now wired (was a known gap, resolved)

> **Update (2026-06-23):** this gap is **closed**. The earlier draft warned that v2 components
> weren't re-exported. They now are, and the skill keeps them that way automatically.

For a child app to `import { Button }`, the component must be re-exported from `components/index.ts`
(the barrel that `pnpm build` bundles into `dist/index.js`). What changed:

1. **All shipped v2 components are now in the barrel** — currently Accordion, Button, Combobox,
   Command, Dialog, DropdownMenu, Field, Input, Label, Popover, Select (plus compound sub-parts
   like `DialogTrigger`). This list is illustrative and grows over time — the authoritative set is
   whatever [`components/index.ts`](../components/index.ts) re-exports (cross-check with
   `ls components/v2/`). Verified: `pnpm build` succeeds and the built `dist/index.js` exports them.
2. **The `component-builder-v2` skill now auto-adds every new component to the barrel** as a
   required step (its Phase 3.5). You no longer add exports by hand — building a component
   exports it.

The pattern the barrel/skill uses (for reference):

```ts
// components/index.ts
export * from "./v2/Thing/Thing";            // component + all compound sub-parts in one line
export type * from "./v2/Thing/Thing.types"; // the Props/types
```

> Net effect: a freshly built or freshly published fork is shippable as-is. No manual barrel
> step remains for either existing or future components.

---

## 3. Creating a new component with `component-builder-v2`, then importing it

The skill scaffolds **into the fork**, not the child app.

1. **In the fork**, ask: *"build a Tabs component"* → `component-builder-v2` generates
   `components/v2/Tabs/` (TSX + types + variants + stories), using your branded semantics,
   on Radix where applicable.
2. **The barrel export is automatic** — the skill adds `Tabs` to `components/index.ts` as part
   of building it (Phase 3.5). No manual step.
3. **Verify in the fork** (per `CLAUDE.md`):
   - `npx tsc --noEmit`
   - scoped Storybook build
   - `pnpm run lint`
   - `pnpm run validate-tokens` (must exit 0)
4. `pnpm build` → bump version → publish / push.
5. **In the child app:** `pnpm update @geekyants/ds-geekyants`, then
   `import { Tabs } from "@geekyants/ds-geekyants"`.

> New `--ext-*` brand tokens a component introduces live in `semantics.css`, are compiled into
> `dist/geeklego.css` by `build:css`, and reach the child app automatically — no child-side config.

---

## Summary

| You want to… | Where | How |
|---|---|---|
| Re-brand / theme | **fork** | Token Editor (`pnpm run dev`) edits `design-system/v2/*.css` → `pnpm build:css` → ships in `dist/geeklego.css` |
| Use the design system in the app | **child app** | `import "@geekyants/ds-geekyants/styles"` once at root |
| Use components | **child app** | `import { Button } from "@geekyants/ds-geekyants"` |
| Add a new component | **fork** | `component-builder-v2` skill (auto-adds to `components/index.ts`) → build → publish → `pnpm update` in app |

**Barrel status: wired.** All shipped v2 components are re-exported from `components/index.ts`,
and the skill auto-exports every new one. A built/published fork is shippable as-is — no manual
barrel step remains.

---

## Open questions for the dev team

- Publishing target: public npm, private registry, or GitHub Packages?
- Distribution: real published package vs. git dependency (and if git, commit `dist/` or `prepare` build)?
- Should the barrel re-export **all** v2 components, or a curated public surface?
- Versioning/release policy for token-only changes (theme bumps) vs. component changes?
