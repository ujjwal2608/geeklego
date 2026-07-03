# GeekLego — Design System Guide

> A complete guide to how GeekLego is built: the token model, every token category, theming, the component pattern, and how to extend it. Read this together with the reference component at `components/v2/Button/`.

GeekLego is a design-system-first React component library on **Tailwind CSS v4 + ShadCN/Radix UI**. "Design-system-first" means the **token system is the source of truth** — components are an expression of it. You never hardcode a value or invent vocabulary; you consume tokens.

---

## 1. The 2-tier model

Everything in GeekLego flows in one direction, and you never skip a tier:

```
TIER 1 — PRIMITIVES   GeekLego's own brand palette + scales (raw values)
                      --color-brand-600   --spacing-4   --radius-lg   --text-base
                          ↓ aliased by
TIER 2 — SEMANTICS    ShadCN / Tailwind STANDARD vocabulary (the interface)
                      --primary   --background   --border   --ring   --radius
                          ↓ consumed as
COMPONENTS            standard Tailwind utilities, zero custom vocabulary
                      className="bg-primary text-primary-foreground rounded-md"
```

- **Primitives** = *what exists.* Raw values — the brand's palette, spacing scale, type scale. Authored once, rarely touched.
- **Semantics** = *what it's for.* Role names that alias a primitive (`--primary: var(--color-brand-600)`). This is the themeable layer.
- **Components** = *the job, never the value.* They reference semantics via Tailwind utilities only.

> There is **no third "component-token" tier.** GeekLego v2 is strictly 2-tier. If you want a `--button-bg` token, you actually want either a standard utility or an `--ext-*` token (see §7).

**The token chain rule:** `primitive → semantic → utility`. Never skip, never hardcode.
- Every semantic aliases a primitive (`--primary: var(--color-brand-600)`), never a raw value.
- Components reference semantics only — never a primitive directly, never a literal (`#6366f1`, `40px`).

---

## 2. Tier 1 — Primitives (every category)

Primitives are registered in `design-system/v2/primitives.css` under Tailwind v4's `@theme` block (and mirrored in `:root` so `var()` resolves in the browser). These are the full set of raw scales:

### Color
Eleven-step ramps (`50` lightest → `950` darkest), authored in **OKLCH** for perceptually even steps:

| Ramp | Identity | Example |
|---|---|---|
| **Neutral** | Greys — text, surfaces, borders | `--color-neutral-0` … `--color-neutral-950` |
| **Brand** | The signature blue | `--color-brand-600` |
| **Accent** | Warm orange | `--color-accent-500` |
| **Success** | Green | `--color-success-500` |
| **Warning** | Amber | `--color-warning-500` |
| **Error** | Red | `--color-error-500` |
| **Info** | Blue | `--color-info-500` |

```css
--color-brand-600: oklch(55.793% 0.185 262.298);
```

### Typography
- **Font families:** `--font-sans` (Inter), `--font-mono` (JetBrains Mono), `--font-display`.
- **Sizes:** `--text-2xs` … `--text-9xl` (0.625rem → 6rem).
- **Weights:** `--font-weight-thin` (100) … `--font-weight-extrabold` (800).
- **Line height:** `--leading-none` … `--leading-5xl`.
- **Letter spacing:** `--tracking-tightest` … `--tracking-loosest`.

> Note: the CSS prefix is the Tailwind namespace (`--text-*`, `--leading-*`, `--tracking-*`, `--font-*`), which differs from the Token Editor's model keys (`fontSize`, etc.).

### Spacing
`--spacing-0` … `--spacing-72` (rem, base 16px), plus `--spacing-px` and a few raw half-steps (`--spacing-raw-2/6/10/14`). Drives `p-*`, `m-*`, `gap-*`, `w-*`, `h-*`.

### Radius
`--radius-none` … `--radius-full` (`--radius-sm` 0.125rem → `--radius-6xl` 3rem → `--radius-full` 9999px).

### Border width
`--border-width-hairline` (1px), `--border-width-default` (2px), `--border-width-focus` (2px), `--border-width-thick` (4px).

### Z-index
Named layers: `--z-index-base` (0) → `--z-index-dropdown` (100) → `--z-index-sticky` (200) → `--z-index-overlay` (300) → `--z-index-modal` (400) → `--z-index-toast` (500) → `--z-index-tooltip` (600).

### Motion
- **Durations:** `--duration-instant` (0ms) … `--duration-slowest` (700ms), plus stagger steps.
- **Easing:** `--ease-linear`, `--ease-in`, `--ease-out`, `--ease-in-out`, `--ease-spring`.

### Breakpoints
`--breakpoint-sm` (640px) … `--breakpoint-2xl` (1536px).

### Other scales
- **Icon sizes:** `--icon-size-xs` (0.75rem) … `--icon-size-2xl` (3rem).
- **Line clamp:** `--line-clamp-1` … `--line-clamp-6`.
- **Content widths:** `--content-max-width-*` and `--content-min-width-*`.
- **Shadow color:** `--color-shadow-neutral`.

> **Opacity is intentionally absent** — stock Tailwind/ShadCN defines no opacity theme scale, and adding one would hijack the slash modifier (`bg-primary/90`) into an invalid color-mix and break hover tints.

**Rule:** Never use a primitive directly in a component. Primitives feed the semantic layer only.

---

## 3. Tier 2 — Semantics

A semantic is a **role** that aliases a primitive and holds no raw value. Components touch *only* this layer. GeekLego uses the **standard ShadCN/Tailwind vocabulary** — no invented names — so it's familiar to every dev and every LLM, and is paste-and-go with Tailwind utilities.

### Color semantics

**Surfaces & content**

| Token | Aliases (light) | Used for |
|---|---|---|
| `--background` / `--foreground` | neutral-0 / neutral-900 | Page base + default text |
| `--card` / `--card-foreground` | neutral-0 / neutral-900 | Card surface + text |
| `--popover` / `--popover-foreground` | neutral-0 / neutral-900 | Floating surfaces |
| `--muted` / `--muted-foreground` | neutral-100 / neutral-900 | Quiet surfaces & text |

**Actions**

| Token | Aliases (light) | Used for |
|---|---|---|
| `--primary` / `--primary-foreground` | brand-600 / neutral-0 | Main call-to-action |
| `--secondary` / `--secondary-foreground` | neutral-100 / neutral-900 | Lower-emphasis buttons |
| `--accent` / `--accent-foreground` | neutral-100 / neutral-900 | **Hover/highlight surface — neutral, not a brand pop** |
| `--destructive` / `--destructive-foreground` | error-500 / neutral-0 | Dangerous actions |

> ⚠️ `--accent` is **not** the orange accent ramp. In ShadCN vocabulary it's the *hover/highlight* role, kept neutral so brand doesn't bleed into every hover.

**Lines & focus**

| Token | Aliases (light) | Used for |
|---|---|---|
| `--border` | neutral-200 | Dividers, card edges |
| `--input` | neutral-200 | Form-field borders |
| `--ring` | brand-600 | Keyboard focus ring |

**Radius & charts**
- `--radius` → `--radius-lg`. Components derive `sm`/`md`/`lg`/`xl` from this one value via `calc()`.
- `--chart-1…5` → brand / accent / success / warning / info — the data-viz series.

### How the semantic layer wires up (`semantics.css`)

```css
/* 1 · Raw semantic vars — each aliases a primitive. This is the themeable layer. */
:root { --primary: var(--color-brand-600); --background: var(--color-neutral-0); … }

/* 2 · Register each semantic as a Tailwind v4 utility. */
@theme inline { --color-primary: var(--primary); … }
```

**The `inline` keyword is load-bearing.** It makes Tailwind emit utilities that resolve the `var()` *at runtime*, so a theme override (`.dark { --primary: … }`) re-themes live without a rebuild. This is the single mechanism behind all theming.

### The standard semantic set
`--background` `--foreground` · `--primary` `--primary-foreground` · `--secondary` `--secondary-foreground` · `--muted` `--muted-foreground` · `--accent` `--accent-foreground` · `--destructive` `--destructive-foreground` · `--border` · `--input` · `--ring` · `--card` `--card-foreground` · `--popover` `--popover-foreground` · `--radius`.

**Do not invent core semantics ad hoc.** If GeekLego genuinely needs one ShadCN doesn't define, extend the set deliberately, document it as "GeekLego extends ShadCN," and add it to `semantics.css` (both the `:root` and `@theme inline` blocks).

---

## 4. Light & dark mode

GeekLego ships **both modes from a single set of components**. A mode isn't hardcoded anywhere — it's a different set of values behind the same roles.

**Switch it** by adding a selector to a wrapper. Both are supported:
- `[data-theme="dark"]` — Token Editor / Storybook switch
- `.dark` — ShadCN convention

```html
<html class="dark">      <!-- everything inside re-themes -->
<div data-theme="dark">  <!-- or scope it to a subtree -->
```

**What changes: only the semantic layer.** Primitives and components don't change. A theme (`themes/dark.css`) re-points each role at a different *step* of the same ramp so contrast holds.

> **Important — the brand stays the brand.** Dark mode does **not** swap the brand for a neutral. The brand hue is constant; what shifts is the *step* (lightness/chroma) chosen for legibility. A brand-blue at `brand-600` on a light page becomes a lighter brand step (e.g. `brand-400`) on a dark page — still unmistakably the brand. You re-point *which step*, not *which hue*.

```css
:root {                                       /* light — default */
  --background: var(--color-neutral-0);
  --primary:    var(--color-brand-600);
}
.dark, [data-theme="dark"] {                  /* dark — same roles, re-pointed */
  --background: var(--color-neutral-950);     /* surface inverts */
  --primary:    var(--color-brand-400);       /* SAME brand hue, lighter step */
  --ring:       var(--color-brand-300);       /* brand, lifted for visibility */
}
```

> **Mental model:** Light and dark aren't two designs — they're two answers to the same questions ("what is background? what is primary?"). Components ask; the theme answers. The brand's *identity* is the same answer in both; only its *value* is tuned.

**Brand forks** work the same way as themes, one level up: re-point the Tier-2 semantics at a different primitive ramp.

---

## 5. File layout (`design-system/v2/`)

```
design-system/v2/
├── index.css            ← entrypoint. @imports the three below, in order (order matters)
├── primitives.css       ← Tier 1. @import "tailwindcss" + the @theme palette/scales
├── semantics.css        ← Tier 2. :root aliases + @theme inline registration + the --ext-* block
└── themes/
    └── dark.css         ← dark theme = Tier-2 overrides under [data-theme="dark"], .dark
```

- `design-system/v2-defaults/` holds pristine factory-reset copies for "reset to defaults" / export diffs — don't hand-edit as part of normal work.
- v2 imports `design-system/v2/index.css` **only**. There is no legacy `geeklego.css`.

---

## 6. Component architecture

**Flat, no atom/molecule/organism tiers, no catalog.** Every component lives in `components/v2/<Name>/`. Atomic design survives as a *composition discipline* (decompose → build leaves → compose), not a folder taxonomy.

### Files per component

```
<ComponentName>/
├── <ComponentName>.tsx          ← implementation (forwardRef + cn + Radix)
├── <ComponentName>.types.ts     ← Props (native attrs + VariantProps + asChild?)
├── <component-name>-variants.ts ← cva variants (omit only if the component has none)
└── <ComponentName>.stories.tsx  ← Storybook stories
```

Add a `README.md` only when the API/a11y genuinely warrants it. No boilerplate READMEs or `mock-data.json`.

### The pattern — ShadCN/Radix (proven by Button)

- **`cva` variants** in a separate `<name>-variants.ts` — base classes + `variants` + `defaultVariants`, all standard semantic utilities.
- **`cn()`** (`clsx` + `tailwind-merge`) merges variant output with consumer `className`, last-wins.
- **`forwardRef` + `displayName`** (plain `forwardRef`, not `memo`).
- **`asChild`** via Radix `<Slot>` for polymorphic rendering.
- **`"use client";`** when the component uses hooks/refs/interactivity.

```tsx
// Button.tsx — the reference
"use client";
import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../lib/cn";
import { buttonVariants } from "./button-variants";
import type { ButtonProps } from "./Button.types";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";
```

### Radix-first rule
Before hand-rolling anything with a11y, keyboard nav, focus trapping, portals, or `aria-activedescendant` behavior, **check whether `@radix-ui/react-*` provides the primitive** (Dialog, Popover, Tabs, Tooltip, Select, Dropdown…) and build on it. Radix delivers the focus trap, escape dismiss, click-outside, roving tabindex, and ARIA wiring natively — don't reimplement them.

### Compound components
Use the ShadCN sub-component-export pattern (named exports, each often wrapping a Radix primitive part). Prefer the Radix primitive's built-in context over a hand-rolled `createContext`.

---

## 7. How a token reaches a component

A component names a **role** via a utility; the chain resolves at runtime. The real `Button` default variant:

```ts
default: "bg-primary text-primary-foreground hover:bg-primary/90"
```

resolves:

```
bg-primary  →  --color-primary  →  --primary  →  --color-brand-600  →  oklch(…)
 (utility)      (@theme inline)     (semantic)      (primitive)          (raw value)
```

Because `@theme inline` resolves `var(--primary)` at runtime, a `.dark` wrapper re-points `--primary` and the same button re-paints — no rebuild, no `dark:` class. `hover:bg-primary/90` derives hover from the same token, so hover tracks the theme too.

### Custom variants — the `--ext-*` seam

Brand-specific variants (the Button's `gamified`) are the one place GeekLego departs from pure ShadCN vocabulary. Keep them contained:

1. Token name: `--ext-<component>-<variant>-<property>`, in the **separate** `--ext-*` block of `semantics.css` (its own `:root` + `@theme inline`).
2. The token still chains to a primitive — never a raw value.
3. In `cva`, a custom variant uses **only** its `--ext-*` utilities and **none** of the core semantics.

```ts
// gamified consumes ONLY --ext-* tokens
gamified: "bg-ext-button-gamified-bg text-ext-button-gamified-foreground …"
// chain: bg-ext-button-gamified-bg → --ext-button-gamified-bg → --color-accent-500
```

The `Sidebar` uses the same seam (`--ext-sidebar-*`) for its own navigation surface, distinct from `--card`/`--background`.

---

## 8. How components are styled

**Standard semantic Tailwind utilities via `className`. No inline styles, no hardcoded values, no arbitrary literals.**

```tsx
// Correct
<button className="bg-primary text-primary-foreground border-input ring-ring rounded-md" />
// Correct — custom variant via --ext-* utilities
<button className="bg-ext-button-gamified-bg text-ext-button-gamified-foreground" />
// Wrong — inline style, hardcoded hex/px, bare arbitrary values (bg-[#6366f1], h-[40px])
```

Because semantics are registered as real utilities (`@theme inline`), you write `bg-primary`, **not** `bg-[var(--primary)]`. Inline `style` is acceptable only for genuine runtime-dynamic values via CSS-custom-property injection (`style={{ '--x': value }}`), SVG props, or data-driven positioning.

---

## 9. Naming conventions

| Thing | Convention | Example |
|---|---|---|
| Component folder/file | PascalCase | `Button/`, `Button.tsx` |
| Variants file | kebab-case | `button-variants.ts` |
| Component export | named, matching folder | `export const Button` |
| Core semantic tokens | ShadCN standard kebab-case | `--primary`, `--ring` |
| Custom-variant tokens | `--ext-<component>-<variant>-<property>` | `--ext-button-gamified-bg` |
| TS interfaces | PascalCase + `Props` | `ButtonProps` |
| Story titles | `v2/<Name>` | `v2/Button` |

---

## 10. Stack

React 19 · TypeScript 5.7+ · **Tailwind CSS v4** · Vite 6 · Storybook 10 · Vitest 4 · Playwright · lucide-react.
Component deps: `@radix-ui/react-*` (per component), `class-variance-authority`, `clsx`, `tailwind-merge`. No other styling libraries; no `styled-components`/`emotion`/CSS modules. ShadCN is **not** a dependency — we hand-write off its pattern.

Package manager is **pnpm** — install with `pnpm add <pkg>`, never `npm install`.

---

## 11. Verifying & extending

**Build/check the slice through the real pipeline before declaring done:**
- `npx tsc --noEmit` — type-check.
- Build the v2 story via Storybook/Vite — confirms the full chain resolves (`--color-brand-600 → --primary → bg-primary`), `--ext-*` utilities emit, and the dark override fires for both selectors.
- `pnpm run lint` — ESLint flat config, `--max-warnings 0`. Also enforces v2 import discipline (bans legacy `atoms/molecules/organisms` and direct `geeklego.css` imports). Baseline is **0 warnings**.
- `pnpm run validate-tokens` — must exit 0. Checks the primitive→semantic chain (no broken refs, no hardcoded values).

**To add a new token:** add the primitive to `primitives.css` (`@theme` + `:root` mirror), alias a semantic in `semantics.css` (both `:root` and `@theme inline`), then consume it via the generated utility. Every new component must be re-exported from `components/index.ts` so `pnpm build` bundles it.

---

## 12. The rules in one breath

**Never:** hardcode a value · write a component-token tier · reference a primitive from a component · invent core semantics ad hoc · reimplement focus trap / escape / click-outside / portals when Radix provides them · use inline `style` for a value that could be a class · use bare arbitrary literals · put `--ext-*` inside the core semantic block · write a DarkMode story without both `data-theme="dark"` and `.dark`.

**Always:** primitive → semantic → utility · standard ShadCN vocabulary, `--ext-*` only for brand variants · Radix-first · `cva` + `cn` + `forwardRef` + `Slot` · every semantic works in light and dark · verify through `tsc` + Storybook + `lint`.

> **Primitive = the value. Semantic = the job. Component = the job, never the value.**
> A theme re-points *roles* — it tunes the *step*, never the brand's *hue*.
