# GeekLego — Project Overview (end to end)

> **What this is:** the single narrative document for the whole GeekLego v2 system — what it is,
> how every piece fits together, how components are built (by hand and via the skill), how Radix +
> ShadCN-pattern + Tailwind v4 combine, how the Token Editor works, how `--ext-*` custom variants
> are handled today (and why they're still experimental), and where the architecture is heading.
>
> **Who this is for:** developers who need to understand the existing system *and then plan/build the
> next pipelines — React Native and Flutter.* §8 is written specifically for that: it gives you the
> IR contract you'll consume, the real shape of the data, the format gotchas (OKLCH!), a concrete
> consume-the-IR recipe for each platform, the honest current state, and an ordered starting path.
>
> **Companion docs:** [`CLAUDE.md`](../CLAUDE.md) is the authoritative *rules* file; this is the
> *map*. [`MULTI-TARGET-ARCHITECTURE.md`](MULTI-TARGET-ARCHITECTURE.md) is the forward plan;
> [`CONSUMING-A-FORK.md`](CONSUMING-A-FORK.md) is the consumer guide. Where any of these disagree on
> a rule, `CLAUDE.md` wins.
>
> **Status / date:** reflects the repo as of 2026-06-23 (branch `geeklego-v2-beta-v0.4`).

---

## 1. What GeekLego is

GeekLego is an open-source, **design-system-first** React component library. The phrase
"design-system-first" is the whole thesis: the **token system is the source of truth**, and
components are an *expression* of it. You never hardcode a colour or a size in a component, and you
never invent design vocabulary inside a component — you consume tokens.

Concretely, the repo ships four things that interlock:

| # | Thing | Lives in | One-liner |
|---|---|---|---|
| 1 | **A 2-tier design system** | `design-system/v2/` | Brand primitives aliased to a standard ShadCN/Tailwind semantic vocabulary. |
| 2 | **A component library** | `components/v2/` | ShadCN-pattern React components (`cva` + `cn()` + Radix), styled only with semantic utilities. |
| 3 | **An AI generation skill** | `.claude/skills/component-builder-v2/` | Generates new v2 components that follow every rule below. |
| 4 | **A Token Editor "cockpit"** | `app/` | A live GUI to edit primitives + semantics, manage themes, and export to CSS / IR / design.md. |

The published npm package (`@geeklego/ui`) is just (1) + (2): a compiled `dist/index.js` (the
components) plus a compiled `dist/geeklego.css` (the tokens + theming + the Tailwind utility classes
the components reference). A consuming app imports the CSS once and imports components by name — it
does **not** need Tailwind configured to use them.

### A bit of history (so the repo state makes sense)

GeekLego *used to be* a **3-tier** system (primitive → semantic → component-token) with
atom/molecule/organism component folders and hand-rolled accessibility. That whole architecture was
**cut on 2026-06-21** in favour of the **2-tier ShadCN/Radix** system documented here. The old code
(`components/{atoms,molecules,organisms}/`, `design-system/geeklego.css`, the old `component-builder`
skill) is **deleted**. ESLint actively bans importing from it. Everything new lives under
`components/v2/` and `design-system/v2/`. If you ever see a reference to component-tokens or
atom/molecule/organism, it's stale — ignore it.

---

## 2. The 2-tier token model

```
Tier 1 — PRIMITIVES    geeklego's own brand palette/scales (the brand seam, unchanged)
                       --color-brand-900   --color-accent-500   --spacing-4   --radius-lg   --text-base
                           ↓ aliased by
Tier 2 — SEMANTICS     ShadCN / Tailwind STANDARD vocabulary (the interface components consume)
                       --primary / --primary-foreground   --background / --foreground
                       --secondary  --muted  --accent  --destructive  --border  --input  --ring  --card  --popover  --radius

COMPONENTS             standard Tailwind v4 utilities, zero custom vocabulary:
                       className="bg-primary text-primary-foreground border-input ring-ring rounded-md"

THEMES                 a theme = a set of Tier-2 overrides  →  .dark { --primary: …; --background: … }
CUSTOM VARIANTS        --ext-<component>-<variant>-*  (namespaced, separate from the core semantics)
```

**The token chain rule:** `primitive → semantic → utility`. Never skip, never hardcode.
- Every semantic aliases a primitive: `--primary: var(--color-brand-900)` — never a raw value.
- Every `--ext-*` token also chains to a primitive: `--ext-button-gamified-bg: var(--color-accent-500)`.
- Components reference **semantics only**, via standard utilities. There is **no component-token tier.**

### Why standard ShadCN vocabulary?

The only geeklego-specific layer is the **primitive palette** (the brand seam). The semantic interface
is deliberately standard — `--primary`, `--background`, `--ring` — because it's industry-standard, in
every LLM's training set, native to Tailwind v4, and paste-and-go. A brand "fork" of GeekLego diverges
only in *primitive values*; the semantic interface (and therefore every component) stays identical.

### File layout (`design-system/v2/`)

```
design-system/v2/
├── index.css            ← entrypoint; @imports the three below, IN ORDER (order matters)
├── primitives.css       ← Tier 1: @import "tailwindcss" + the @theme palette/scales + a :root mirror
├── semantics.css        ← Tier 2: :root aliases + @theme inline registration + the --ext-* block
└── themes/
    └── dark.css         ← dark theme = Tier-2 overrides under [data-theme="dark"], .dark

design-system/v2-defaults/   ← pristine factory-reset copies of the three files (diff baseline / "reset")
```

`index.css` imports in a strict order — primitives, then semantics, then dark:

```css
@import "./primitives.css";
@import "./semantics.css";
@import "./themes/dark.css";
```

### Tier 1 — primitives

Primitives live in a Tailwind v4 `@theme { … }` block (CSS-first token registration) **and** are
mirrored into `:root` (because the `@theme` at-rule is invisible to browsers — the `:root` mirror is
what `var()` resolves against at runtime). Examples:

```css
@theme {
  --color-brand-900:  oklch(21% 0.006 285.885);
  --color-accent-500: oklch(70.487% 0.187 47.604);   /* the gamified accent */
  --spacing-4:        1rem;
  --radius-lg:        0.5rem;
  --text-base:        1rem;
  --font-weight-medium: 500;
}
:root {
  --color-brand-900:  oklch(21% 0.006 285.885);       /* mirrored for runtime var() resolution */
  /* … */
}
```

### Tier 2 — semantics (and why `@theme inline`)

`semantics.css` does three things, in three structurally-separate blocks:

**1. `:root` aliases** — the themeable layer. Each semantic points at a primitive:

```css
:root {
  --background: var(--color-neutral-0);
  --foreground: var(--color-neutral-900);
  --primary:    var(--color-brand-900);
  --primary-foreground: var(--color-neutral-0);
  --destructive: var(--color-error-500);
  --border:     var(--color-brand-200);
  --ring:       var(--color-brand-900);
  --radius:     var(--radius-lg);
  /* … */
}
```

**2. `@theme inline` registration** — turns each semantic into a real Tailwind utility:

```css
@theme inline {
  --color-primary:    var(--primary);      /* → enables `bg-primary`, `text-primary`, … */
  --color-background: var(--background);
  --radius-lg:        var(--radius);
  --radius-md:        calc(var(--radius) - 2px);
  /* … */
}
```

> **Why the `inline` keyword is load-bearing:** it makes Tailwind emit utilities that resolve the
> `var()` *at runtime* rather than baking the value in at build time. That's exactly what lets a theme
> override (`.dark { --primary: … }`) re-theme the page live with no rebuild. Without `inline`,
> `bg-primary` would be frozen to the light-mode value. This is why you write **`bg-primary`** in v2,
> not the old 3-tier `bg-[var(--primary)]` workaround.

**The standard semantic set** (do not invent new core semantics ad hoc):
`--background` `--foreground` · `--primary`/`-foreground` · `--secondary`/`-foreground` ·
`--muted`/`-foreground` · `--accent`/`-foreground` · `--destructive`/`-foreground` · `--border` ·
`--input` · `--ring` · `--card`/`-foreground` · `--popover`/`-foreground` · `--radius`.

### Themes

A theme is nothing but a set of Tier-2 overrides. `themes/dark.css` re-points the semantics at
*different* primitives and **must set both selectors** — `[data-theme="dark"]` (used by the Token
Editor and Storybook) and `.dark` (the ShadCN/Next.js convention):

```css
[data-theme="dark"],
.dark {
  --background: var(--color-neutral-950);
  --foreground: var(--color-neutral-50);
  --primary:    var(--color-neutral-50);
  --primary-foreground: var(--color-brand-900);
  --ring:       var(--color-brand-300);
  /* … only Tier-2 vars change; primitives and components are untouched … */
}
```

Because of `@theme inline`, flipping that selector re-themes everything that uses `bg-primary`,
`text-foreground`, etc. — including components that were never told about dark mode.

---

## 3. The component architecture

**Flat, no tiers.** Every component is a folder under `components/v2/<ComponentName>/`. Atomic design
survives only as a *composition discipline* (decompose → plan the tree → build leaves first →
compose), not as a folder taxonomy. There is no atom/molecule/organism, no catalog. Import discipline
is enforced by ESLint, not folder structure.

### The canonical shape (the Button reference)

[`components/v2/Button/`](../components/v2/Button/) is the reference implementation for every rule.
A component slice is **four files**:

```
Button/
├── Button.tsx            ← implementation: forwardRef + cn() + Radix Slot
├── Button.types.ts       ← Props: native attrs + VariantProps + asChild?
├── button-variants.ts    ← cva() variants (base + variants + defaultVariants)
└── Button.stories.tsx    ← Storybook stories (incl. a DarkMode story)
```

**`button-variants.ts`** — variants defined with `cva`. Base classes are shared; each variant is just
standard semantic utilities. Note how the `gamified` custom variant uses **only** `--ext-*` utilities
and **none** of the core semantics (more on that in §6):

```ts
export const buttonVariants = cva(
  [ "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50" ].join(" "),
  {
    variants: {
      variant: {
        default:     "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:   "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:     "border border-input bg-background text-foreground hover:bg-muted",
        ghost:       "bg-transparent text-foreground hover:bg-muted",
        link:        "bg-transparent text-primary underline-offset-4 hover:underline",
        gamified:    "bg-ext-button-gamified-bg text-ext-button-gamified-foreground shadow-[var(--ext-button-gamified-shadow)] hover:bg-ext-button-gamified-bg-hover",
      },
      size: { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-11 px-6 text-base", icon: "size-10 p-0" },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);
export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
```

**`Button.tsx`** — `forwardRef` + `displayName`, `cn()` to merge variant output with the consumer's
`className`, and `asChild` via Radix `<Slot>` for polymorphic rendering:

```tsx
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

**`Button.types.ts`** — extend the native element attributes + the `cva`-derived `VariantProps`:

```ts
export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  asChild?: boolean;   // render the child element instead of <button>, via Radix Slot
}
```

### `cn()` — the merge helper

[`components/v2/lib/cn.ts`](../components/v2/lib/cn.ts) is `clsx` + `tailwind-merge`:

```ts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

`clsx` flattens conditional/array class inputs; `tailwind-merge` dedupes conflicting Tailwind
utilities **last-wins**, so a consumer's `className` cleanly overrides the variant default
(`<Button className="bg-red-500" />` actually wins over `bg-primary`).

### `asChild` / `Slot`

`asChild` lets a component render *as* its child element while still applying its styles and merging
its props — e.g. a link that looks like a button:

```tsx
<Button asChild><a href="/save">Save</a></Button>   // renders <a>, not <button>, with button styling
```

---

## 4. How Radix UI, the ShadCN pattern, and Tailwind v4 combine

These three are doing three *different* jobs. They don't overlap:

| Layer | Job | In this repo |
|---|---|---|
| **Tailwind CSS v4** | The styling engine + the token registry. | `@theme` registers primitives; `@theme inline` registers semantics as utilities. Components style with `bg-primary`, `border-input`, etc. |
| **The ShadCN pattern** | The *component authoring convention* — NOT a dependency. | `cva` variants + `cn()` merge + `forwardRef` + `Slot` + compound sub-component exports. We hand-write off this pattern. |
| **Radix UI** | The *behaviour* layer — accessibility, keyboard nav, focus trap, portals, ARIA. | `@radix-ui/react-*` primitives. We wrap them and add styling; we never re-implement a11y. |

> **ShadCN is not a dependency.** Its CLI copies source into a repo and fights geeklego's token setup,
> so we *hand-write off the ShadCN pattern* instead. There is no `components.json`, no CLI wiring, and
> shipped code never names ShadCN. v2 files use **relative imports** between each other, never package
> paths.

### The Radix-first rule

Before hand-rolling anything with accessibility, keyboard navigation, focus trapping, portals, or
`aria-activedescendant` behaviour, **check whether a `@radix-ui/react-*` primitive already provides
it** — and build on it. Radix delivers the focus trap, escape-to-dismiss, click-outside, roving
tabindex, and ARIA wiring natively. This is the one genuinely new decision v2 made versus the old
3-tier system, which hand-rolled all of that.

### Compound components on Radix (the Dialog example)

[`components/v2/Dialog/`](../components/v2/Dialog/) shows the pattern: **Radix owns the behaviour and
the context; we own the look.** Pass-through parts are re-exported straight from Radix; styled parts
are thin `forwardRef` wrappers that add semantic classes:

```tsx
export const Dialog        = RadixDialog.Root;     // pass-through — Radix coordinates children
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose   = RadixDialog.Close;

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, showClose = true, ...props }, ref) => (
    <DialogPortal>
      <DialogOverlay />
      <RadixDialog.Content
        ref={ref}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 gap-4",
          "rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-lg",
          "data-[state=open]:opacity-100 data-[state=closed]:opacity-0",
          className,
        )}
        {...props}
      >
        {children}
        {showClose && <RadixDialog.Close aria-label="Close"><X className="size-4" /></RadixDialog.Close>}
      </RadixDialog.Content>
    </DialogPortal>
  ),
);
```

No `createContext`, no `useFocusTrap`, no `cloneElement` — Radix's `Root` does the coordinating, the
focus trap, the escape dismiss, and wires `aria-labelledby`/`aria-describedby` via `DialogTitle` /
`DialogDescription`. We only add positioning + `bg-popover border-border shadow-lg`.

### What's shipped, and on what backbone

| Component | Backbone | Notes |
|---|---|---|
| **Button** | hand-rolled (`cva`+`cn`+`Slot`) | the reference leaf |
| **Input**, **Label**, **Field** | styled leaves / `@radix-ui/react-label` | Field uses `react-hook-form` for form state |
| **Dialog** | `@radix-ui/react-dialog` | compound, portalled |
| **Popover** | `@radix-ui/react-popover` | compound, portalled |
| **DropdownMenu** | `@radix-ui/react-dropdown-menu` | compound, portalled |
| **Select** | `@radix-ui/react-select` | compound, portalled |
| **Accordion** | `@radix-ui/react-accordion` | compound |
| **Combobox** + **Command** | `cmdk` + `@radix-ui/react-popover` | the autocomplete recipe |

The authoritative set is whatever `ls components/v2/` shows and whatever
[`components/index.ts`](../components/index.ts) re-exports.

### The barrel

For a consuming app to `import { Button }`, the component must be re-exported from
[`components/index.ts`](../components/index.ts) — the entry `pnpm build` (tsup) bundles into
`dist/index.js`:

```ts
export * from './v2/Button/Button';          // `export *` also picks up compound sub-parts (DialogTrigger, …)
export type * from './v2/Button/Button.types';
```

The `component-builder-v2` skill adds this automatically for every new component (its Phase 3.5), so a
freshly-built fork is shippable with no manual barrel step.

---

## 5. How components get created (the `component-builder-v2` skill)

New components are authored via the **`component-builder-v2`** skill (and *only* that skill — the old
3-tier `component-builder` is deleted and generates the wrong architecture). It triggers on any request
to build/create/scaffold/add a UI element — "build a Button", "add a Dialog", "I need a combobox",
"scaffold a form field", even "implement this Figma spec".

It follows a fixed sequence:

**Phase 0 — Decompose & pick the backbone.** Break the request into a composition tree, then run the
three-way **Radix-first decision** (first match wins):
1. Does Radix provide the primitive? → build on Radix.
2. Else does ShadCN delegate to a headless library? → build on that (`react-hook-form`, `cmdk`,
   `embla-carousel`, `react-day-picker`, `vaul`, `recharts`, `sonner`, `react-resizable-panels`).
3. Else it's just styled markup → hand-roll with `cva` + `cn` + `forwardRef`.

The skill carries a full **Radix primitive map** (`references/radix-primitive-map.md`) — e.g.
Modal→`Dialog`, Tooltip→`Tooltip`, Tabs→`Tabs`, Select→`Select`, Checkbox→`Checkbox`,
Switch→`Switch`, Slider→`Slider`, Toast→`Toast`, polymorphism→`Slot`, and the headless-library
table for the cases Radix doesn't cover.

**Phase 1 — Tokens (only if needed).** Most components reuse standard semantics and add nothing. Add a
genuinely-new *core* semantic to `semantics.css` only deliberately. Add brand-custom `--ext-*` tokens
to their own separate block (see §6).

**Phase 2 — Write the files.** Mirror Button's shape: `<Name>.tsx`, `<Name>.types.ts`,
`<name>-variants.ts` (omit if no variants), `<Name>.stories.tsx`. README only when the API/a11y
genuinely warrants it — no boilerplate.

**Phase 3 — Stories.** Cover Default, Variants, Sizes, each `--ext-*` variant, Disabled/states,
`asChild`, and a **DarkMode** story that sets *both* `data-theme="dark"` and `.dark` (and keeps
`max-w-2xl`). Portalled components (Dialog, Popover, Select) use the `withDarkPortalRoot` decorator —
never inline `documentElement` mutation, which freezes Storybook.

**Phase 3.5 — Barrel export (always).** Append the component to `components/index.ts`. Non-optional —
an unexported component ships nothing.

**Phase 4 — Verify.** `npx tsc --noEmit` · scoped Storybook/Vite build · `pnpm run lint`
(`--max-warnings 0`, also enforces v2 import discipline) · `pnpm run validate-tokens` (must exit 0).

> **Companion skill — `figma-sync`.** Code → Figma **only** (never pulls). It's an LLM-driven Design
> System Auditor + Token Sync Engine with two modes: *Sync Design System* (reads a CSS file, audits
> Figma's variables/text styles, diffs and reconciles) and *Sync Component* (checks tokens exist, then
> builds a full Figma component with variants and variable bindings). Its LLM-one-variable-at-a-time
> approach is exactly the cost problem the deterministic IR (§8) is meant to replace — it's **parked**
> pending that work.

---

## 6. How `--ext-*` is handled today — and why it's experimental

`--ext-*` is GeekLego's escape hatch for **brand-specific component variants** that don't map onto the
standard ShadCN vocabulary. The canonical (and currently *only*) example is Button's **`gamified`**
variant — a chunky, accent-coloured, lifted-shadow CTA that "primary/secondary/outline" can't express.

### The containment rules

1. **Naming:** `--ext-<component>-<variant>-<property>`, e.g. `--ext-button-gamified-bg`.
2. **Its own block.** `--ext-*` tokens get a **separate** `:root` *and* `@theme inline` block in
   `semantics.css`, structurally apart from the core semantic set — so brand variants never pollute
   the themeable standard layer:
   ```css
   :root {
     --ext-button-gamified-bg:         var(--color-accent-500);
     --ext-button-gamified-bg-hover:   var(--color-accent-400);
     --ext-button-gamified-foreground: var(--color-neutral-0);
     --ext-button-gamified-shadow:     0 2px 0 0 var(--color-accent-700);
   }
   @theme inline {
     --color-ext-button-gamified-bg:   var(--ext-button-gamified-bg);   /* → enables bg-ext-button-gamified-bg */
     /* … */
   }
   ```
3. **Still chains to a primitive** — never a raw value (note `var(--color-accent-500)`, not a hex).
4. **A custom variant uses ONLY its `--ext-*` utilities and NONE of the core semantics** — this
   structural separation is what keeps the themeable layer clean. In `button-variants.ts`, `gamified`
   uses `bg-ext-button-gamified-bg` etc., never `bg-primary`.
5. **Dark mode** overrides the `--ext-*` block separately in `themes/dark.css` if the variant needs it.

### How the rest of the toolchain treats it

- **The Token Editor** treats the whole `--ext-*` section as an **opaque pass-through block**
  (`V2ExtBlock = { rawBlock, darkOverride }`). It is captured *verbatim* from `semantics.css` /
  `dark.css` and re-emitted verbatim on save — the editor does not regenerate it token-by-token. This
  is deliberate: the block mixes colour and non-colour tokens (e.g. the composite shadow), so treating
  it as text is safer than modelling it.
- **The IR exporter** parses `--ext-*` out of that opaque block into an `ext` group in the DTCG JSON,
  with the same alias+resolved shape as semantics (the one non-aliasing token,
  `--ext-button-gamified-shadow`, is emitted as a literal `$type: "shadow"`).
- **`validate-tokens`** still enforces the chain on `--ext-*` (must resolve to a primitive).

### Why it's still an *experimental* feature

`--ext-*` is a **deliberate, watched escape hatch, not a settled mechanism.** Today there is exactly
**one** `--ext-*` variant in the entire system (`gamified`). The open question — flagged as a
"watch item" in [`V2-REMAINING-TASKS.md`](V2-REMAINING-TASKS.md) and `CLAUDE.md` — is whether the
containment discipline *holds at scale*. The discipline (own block, chains to primitive, never touches
core semantics) is easy to keep at variant #1; the real test is variant #5. `gamified` is the canary:
if `--ext-*` starts sprawling, or variants start reaching into core semantics, that's the signal the
mechanism needs to be revisited (or that the thing wanting an `--ext-*` token actually wanted a real
standard utility or a deliberately-extended core semantic instead).

So treat `--ext-*` as: **available, governed by strict rules, used once, and under observation.** Reach
for a standard semantic utility first; only fall back to `--ext-*` for a genuinely brand-custom variant
that the standard vocabulary cannot express — and keep it contained.

---

## 7. The Token Editor (the cockpit)

The Token Editor is a Vite app under `app/`, run with `pnpm run dev`. It is a **live GUI over
`design-system/v2/`** — it reads and writes those CSS files directly. (A child app *never* runs the
editor; the editor edits the design-system *source* inside the fork.)

### The model

The editor parses the three CSS files into one flat object, `GeeklegoTokensV2`:

```ts
interface GeeklegoTokensV2 {
  primitives: Primitives;                        // colours, spacing, radius, typography, …
  semantics: { light: V2Semantics; dark: V2Semantics };  // flat maps of name → var() alias
  ext: { rawBlock: string; darkOverride: string };       // the opaque --ext-* passthrough (see §6)
}
```

### How it reads/writes disk — the inline Vite plugin

There is no standalone token-api server. `vite.config.mts` contains an inline `tokenApiPlugin()`
middleware exposing a small REST surface:

| Endpoint | Does | Touches |
|---|---|---|
| `GET /api/load-tokens` | Parse the three v2 files into `GeeklegoTokensV2`. | `design-system/v2/*.css` (read) |
| `POST /api/save-tokens` | Regenerate + write all three CSS files from the merged model, then HMR-notify the UI. | `design-system/v2/*.css` (write) |
| `GET /api/token-usage` | Scan `components/v2/**` for real token usage (var() refs + Tailwind utilities). | `components/v2` (scan) |
| `POST /api/merge-metadata` | Merge staged descriptions/categories/tags into `tokens.metadata.json`. | `design-system/tokens.metadata.json` |
| `POST /api/restore-default` | Restore the three files from `design-system/v2-defaults/`. | `v2-defaults/` → `v2/` |
| `POST /api/sync-build` | Shell out to `build:css` to rebuild `dist/geeklego.css`. | `dist/` |
| `POST /api/export-ir` | Run `export-ir` → `dist/ir/tokens.json`; returns contents for download. | `dist/ir/` |
| `POST /api/export-design-md` | Run `export-ir` then `export-design-md`; returns the markdown. | `dist/ir/` |

### The parser (and the denylist, not allowlist)

`app/src/utils/cssParser.ts` parses each file with *inverted polarity* (for `primitives.css` the
`@theme` block is canonical; for `semantics.css` the `:root` is canonical and `@theme inline` is
regenerated). Two important behaviours:

- **Aliases are preserved unresolved.** `--primary: var(--color-brand-900)` is stored as the literal
  string `var(--color-brand-900)`, never the resolved hex. (This is exactly what the IR contract wants.)
- **Discovering new semantics uses a denylist, not an allowlist gate.** The parser absorbs *any*
  token in the core `:root` block except names starting with `ext-` (the opaque block) or `color-`
  (the `@theme inline` registrations). So a freshly hand-authored semantic like `--info` or `--success`
  round-trips through load→edit→save instead of being dropped. **`semantics.css` is canonical** — you
  add new core semantics there, you never edit a hardcoded key list in the editor as a gate.

### The generator

`app/src/utils/cssGenerator.ts` writes the model back to CSS (regenerating both the `@theme` block and
its `:root` mirror for primitives; `:root` + `@theme inline` for semantics, including the fixed
`--radius` calc() scale), and appends the opaque `--ext-*` block verbatim. It carries a `color-mix()`
resolver for preview.

### Inspector & References

The **Inspector** shows a selected token's detail and **walks the alias chain** (`--ring` →
`--color-brand-900` → its literal) via a dependency graph (`app/src/graph/build.ts`). For *primitives*
it also shows "Used by other tokens" (which semantics alias it). The **References panel** shows *real
component usage* — `scripts/scan-token-usage.ts` scans `components/v2/**` for both `var(--x)` references
and Tailwind utilities (`bg-primary`, `text-sm`, …), with an exact-match guard so `text-primary`
(a colour) isn't mistaken for a `text-` size. So the panel reflects true usage, not guesses.

### Categorising discovered semantics

When a new semantic is discovered, the editor's IA classifier (`app/src/ia/classify.ts`) routes it
into the standard **"Status"** category (the catch-all for feedback colours like info/success/warning)
— it does **not** invent an "Extended" bucket. The UI vocabulary stays 100% ShadCN/Tailwind standard.

### A typography note

Primitive typography uses Tailwind namespaces in CSS (`--text-*`, `--leading-*`, `--tracking-*`,
`--font-*`, `--font-weight-*`) but the editor model keys are friendly (`fontSize`, `lineHeight`,
`letterSpacing`, …). The CSS prefix is *not* the model key — the parser/generator translate between
them (and the `--font-weight-*` regex is checked before bare `--font-*` so weights aren't mis-captured
as families).

### Editor export flows

- **Export modal** (Review → Validation → Diff → Export): stages edits in memory, validates, previews
  a CSS diff, then commits via `/api/save-tokens` + `/api/merge-metadata` + reload + `sync-build`.
- **Update DS**: a *non-destructive* re-scan of `design-system/v2/` from disk (reuses
  `/api/load-tokens`) — absorbs tokens added to the CSS by hand *without* discarding in-flight staged
  edits.
- **Export targets**: CSS (live), **IR (DTCG JSON)**, **design.md**.

---

## 8. The export pipeline & building the next targets (RN + Flutter)

**This section is the brief for the next pipelines.** If you're here to build the React Native or
Flutter target, this is your starting point. The strategy reasoning is in
[`MULTI-TARGET-ARCHITECTURE.md`](MULTI-TARGET-ARCHITECTURE.md); the *how* is below.

### 8.1 The core idea: the IR is the contract

GeekLego is a **fork-per-brand** system. Each brand forks GeekLego, sets its own *primitive* values,
and runs an export that emits one shared, deterministic **token Intermediate Representation (IR)** — a
W3C DTCG-format JSON file at `dist/ir/tokens.json`. **Every other platform — React Native, Flutter,
Figma, plain Design docs — consumes that file.** They do **not** import a shared runtime library.

> **The IR file is the contract. Decoupling lives in the contract, not in shared code.** That is the
> deliberate structural answer to the "Jio problem" — ~400 tightly-coupled libraries where every
> consumer imported shared runtime code, so every change rippled everywhere and adoption stalled.
> Here: one small, standard, versioned file that everyone reads and no one is chained to. **Your RN /
> Flutter pipeline reads `tokens.json` and emits its own native token file. It never `import`s
> GeekLego.**

### 8.2 The IR contract — the real shape you'll consume

Generate it with `pnpm run export-ir` → `dist/ir/tokens.json`. It's deterministic (run twice → 
byte-identical; no timestamp/SHA baked in). The top level is:

```jsonc
{
  "$extensions": { "com.geeklego.ir": {
      "version": "1.0.0", "source": "geeklego-v2",
      "format": "w3c-dtcg", "modes": ["light", "dark"] } },

  // Tier 1 — PRIMITIVES, as DTCG groups. Each token is a leaf (no alias).
  "color":      { "brand": { "900": { "$type": "color", "$value": "oklch(21% 0.006 285.885)" }, … },
                  "accent": { "500": { … } }, "neutral": { … }, "error": { … }, … },
  "spacing":    { "4": { "$type": "dimension", "$value": "1rem" }, … },
  "radius":     { "lg": { "$type": "dimension", "$value": "0.5rem" }, … },
  "fontSize":   { … }, "fontWeight": { … }, "lineHeight": { … }, "letterSpacing": { … },
  "fontFamily": { … }, "borderWidth": { … }, "opacity": { … }, "zIndex": { … },
  "duration":   { … }, "easing": { … }, "breakpoint": { … }, "iconSize": { … },
  "shadowColor": { … }, "contentMaxWidth": { … }, "contentMinWidth": { … }, "lineClamp": { … },

  // Tier 2 — SEMANTICS. Each aliases a primitive; carries BOTH the alias and the resolved value,
  // and the dark mode is on the same token (one token = one object).
  "semantic": {
    "primary": {
      "$type": "color",
      "$value": "{color.brand.900}",                       // ← the DTCG alias reference (light/default)
      "$extensions": {
        "com.geeklego.resolved": "oklch(21% 0.006 285.885)",  // ← resolved literal (light)
        "com.geeklego.modes": {
          "dark": {
            "$value": "{color.neutral.50}",                   // ← alias (dark)
            "com.geeklego.resolved": "oklch(98.5% 0 0)"       // ← resolved literal (dark)
          } } } },
    // full set: accent(-foreground), background, foreground, primary(-foreground),
    // secondary(-foreground), muted(-foreground), destructive(-foreground), card(-foreground),
    // popover(-foreground), border, input, ring, radius
  },

  // --ext-* CUSTOM VARIANTS — same alias+resolved+dark shape as semantics. (See §6.)
  "ext": {
    "ext-button-gamified-bg":     { "$type": "color",  "$value": "{color.accent.500}", "$extensions": { … } },
    "ext-button-gamified-shadow": { "$type": "shadow", "$value": "0 2px 0 0 var(--color-accent-700)", … }
  }
}
```

**The four things a consumer needs to understand:**

1. **Primitives are leaves; semantics are aliases.** A semantic's `$value` is a `{group.token}`
   reference into the primitive tree (`{color.brand.900}`). You decide per-target whether to **emit
   the alias relationship** (keep your native semantic pointing at your native primitive — preserves
   theming and intent) or **emit the resolved literal** (flatten it). The IR gives you both, so you
   choose; prefer preserving the alias.
2. **Both forms are always present.** `$value` = alias; `$extensions["com.geeklego.resolved"]` =
   resolved literal. Take whichever your target wants.
3. **Dark mode lives on the token**, under `$extensions["com.geeklego.modes"].dark` (`{ $value (alias),
   resolved }`). Light is the canonical `$value`. So one token carries both modes — map that onto your
   platform's theming (RN: a `light`/`dark` object or `useColorScheme`; Flutter: two `ThemeData`s or a
   `ColorScheme` pair).
4. **`$type` tells you how to convert:** `color | dimension | fontWeight | number | duration |
   cubicBezier | fontFamily | shadow`. Branch on it in your emitter.

### 8.3 ⚠️ The format gotchas you must handle

These will bite a naive RN/Flutter emitter — plan for them up front:

- **Colours are OKLCH** (`oklch(21% 0.006 285.885)`). **Neither RN nor Flutter consumes OKLCH
  natively.** Your emitter **must** convert OKLCH → the platform's colour type (RN: `rgb(...)` / hex
  string; Flutter: `Color(0xAARRGGBB)`). The cockpit's `app/src/utils/colorUtils.ts` has colour helpers
  to lift/port; there are well-tested OKLCH→sRGB conversions in `culori` if you'd rather pull a lib in
  the build step. **Do the conversion in the emitter, never ship OKLCH to the device.**
- **Dimensions are `rem` / `px` strings** (`"1rem"`, `"2px"`). RN/Flutter want unitless density-
  independent numbers. Decide a `rem` base (16) and strip/convert in the emitter (`1rem` → `16`).
- **`fontFamily` values are CSS stacks** (`"Inter", ui-sans-serif, …`). Pick the first family;
  platform font registration is your concern, not the IR's.
- **The `shadow` ext token still contains a raw `var(--color-accent-700)`** in its `$value` (composite
  shadows aren't fully resolved). Handle it as a special case or skip shadows in v1.
- **`--ext-*` is experimental (see §6).** It's safe to **skip the `ext` group entirely in your v1
  RN/Flutter emitter** — there's exactly one variant and it's under observation. Cover the core
  `semantic` set first.

### 8.4 What's already built (and what isn't) — the honest state

Built and working **in the GeekLego engine**:

- **`scripts/export-ir.ts`** (`pnpm run export-ir`) → `dist/ir/tokens.json`. Reads the v2 CSS via the
  **same `parseGeeklegoV2()` the cockpit uses**, so the IR can never drift from the editor's model.
  ✅ Generated artifact exists on disk today.
- **`scripts/export-design-md.ts`** (`pnpm run export-design-md`) → `dist/ir/design-system.md`,
  consuming the IR (not the CSS) — which proves the IR is sufficient as a contract. ⚠️ The script
  exists and runs, but **the `.md` is not currently checked in** — run `export-ir` then
  `export-design-md` to produce it.
- **Editor export buttons** for IR + design.md, wired through the Vite plugin endpoints (§7).

**Not built — this is the work ahead:**

- **There is no RN target and no Flutter target of any kind.** There are **no stub files, no
  `scripts/export-rn.*`, no `scripts/export-flutter.*`, no native dirs** — searched and confirmed. The
  "RN/Flutter stubs" mentioned in the export-panel plan are *conceptual* (a planned button in the
  cockpit's Export modal), not scaffolding you'll find in the repo. **You are building this from
  zero, on top of the IR.**
- The cockpit's multi-target **Export panel** currently offers CSS / IR / design.md only; RN/Flutter
  entries are not wired.

### 8.5 The recommended path to build an RN / Flutter pipeline

Both targets are the **same shape of problem**: a deterministic script that reads `dist/ir/tokens.json`
and emits a native token file. Mirror `export-design-md.ts` — it's the reference for "a script that
consumes the IR rather than re-parsing CSS."

1. **New file `scripts/export-rn.ts` (or `export-flutter.ts`).** Read `dist/ir/tokens.json` (it's the
   prerequisite — run `export-ir` first, same as design.md does). Do **not** re-parse CSS; consume the
   IR so you inherit the contract for free.
2. **Walk the groups, branch on `$type`,** and convert per §8.3 (OKLCH→native colour, rem→number, etc).
3. **Emit native tokens preserving the alias relationship where you can** — e.g. RN: a typed
   `tokens.ts` with a `primitives` object and a `semantics` object whose values reference the
   primitives, plus a `dark` variant; Flutter: a generated `tokens.dart` with `const` primitive
   `Color`s and a `ColorScheme`/`ThemeData` pair for light/dark.
4. **Skip the `ext` group in v1** (see §8.3 / §6).
5. **Make it deterministic** (stable key order, no timestamps) so re-running is a no-op diff — the IR
   already is; keep your emitter that way too.
6. **Verify** the way the engine verifies the IR: run twice → byte-identical output; spot-check a known
   token (e.g. `semantic.primary`) carries the right value in light *and* dark; confirm every semantic
   resolved to a real primitive (no dangling alias).
7. **Component code is a separate, later problem** — see §8.7. The token pipeline is step one and is
   self-contained.

### 8.6 The two-repo rule (where this work belongs)

> **Mechanism → GeekLego (the engine). Content → the fork (`geekyants/design-system`).**

The RN/Flutter **export scripts are mechanism** — they belong in **GeekLego**, so every future brand
fork inherits them for free. A brand fork diverges **only in primitive token values + brand config**
and rebases from GeekLego upstream to pull engine improvements. **Do not** put the export scripts in a
brand fork — that silently recreates the coupling problem. Validate the pipeline by running it *in* the
fork (with that brand's tokens) and consuming the output in a real RN/Flutter app.

### 8.7 Token targets vs component targets — keep them separate

There are two different problems; don't conflate them:

- **Token targets (this section): deterministic, buildable now.** RN tokens, Flutter tokens, Figma
  variables, design.md — all are *data transformations of the IR*. A single script per target.
- **Component targets: a per-platform rewrite, NOT a script.** You cannot "compile" a Tailwind/DOM
  React component into a Flutter widget or an RN component — that's hand-written native code that
  *consumes the token output* and re-implements the component for that platform's primitives. This is
  the larger, later effort; tackle it **after** the token pipeline exists and is validated.

### 8.8 The rest of the roadmap (context)

Beyond RN/Flutter, also open (per [`V2-REMAINING-TASKS.md`](V2-REMAINING-TASKS.md), which predates the
IR/design.md exporters landing — its #1/#2 are now done):

- **A `doc-generator` skill** adapted to 2-tier, driven off the `design.md` export.
- **Deterministic Figma export** — replacing LLM-driven `figma-sync` with an IR consumer (Ujwal's
  work; `figma-sync` is parked until then). Note: **your IR emitter and the Figma emitter solve the
  same shape of problem** — both consume `tokens.json`. Patterns are shareable.
- **`--ext-*` at scale** — the §6 watch item.
- **Alignment questions** (architecture doc §10): is DTCG JSON the agreed contract for the RN/Flutter/
  Figma teams? Fork↔engine sync cadence/ownership? ("Configurable variants as variables" is a separate
  later track — not part of this.)

---

## 9. Commands & verification quick reference

Package manager is **pnpm** (`npm install` is hard-blocked — use `pnpm add <pkg>`).

| Task | Command |
|---|---|
| Token Editor cockpit | `pnpm run dev` |
| Storybook | `pnpm run storybook` (port 6006) |
| Both | `pnpm run dev:all` |
| Type-check | `npx tsc --noEmit` |
| Lint (JS/TS, enforces v2 imports, `--max-warnings 0`) | `pnpm run lint` |
| Lint CSS | `pnpm run lint-css` |
| Validate token chain (must exit 0) | `pnpm run validate-tokens` |
| Tests | `npx vitest run` (there is no `test` script) |
| Build library | `pnpm run build` (tsup bundle + `build:css`) |
| Build CSS only | `pnpm run build:css` → `dist/geeklego.css` |
| Export IR / design.md | `pnpm run export-ir` · `pnpm run export-design-md` |

**The hard rules, condensed** (full list in `CLAUDE.md`): never hardcode a value; never write a
component-token tier; never reference a primitive directly from a component; never invent core semantic
vocabulary ad hoc; never touch the deleted 3-tier code; never re-implement focus trap / escape /
click-outside / roving tabindex / portals when Radix provides them; never use inline `style` for a
value that could be a class; never use bare arbitrary literals (`bg-[#6366f1]`); keep `--ext-*` in its
own block; always write the DarkMode story with both selectors; never name ShadCN in shipped code;
relative imports only between v2 files.

---

## 10. Map of the docs

| Doc | Purpose |
|---|---|
| **This file** (`PROJECT-OVERVIEW.md`) | End-to-end narrative map of the whole system. |
| [`CLAUDE.md`](../CLAUDE.md) | **Authoritative rules** for v2 — read with the Button slice. |
| [`AGENTS.md`](../AGENTS.md) | Operational supplement to CLAUDE.md (commands, repo structure, quirks). |
| [`MULTI-TARGET-ARCHITECTURE.md`](MULTI-TARGET-ARCHITECTURE.md) | The forward plan — IR-as-contract, two-repo rule, scope fences. |
| [`CONSUMING-A-FORK.md`](CONSUMING-A-FORK.md) | How a child app consumes a re-branded fork. |
| [`V2-REMAINING-TASKS.md`](V2-REMAINING-TASKS.md) | Open follow-up tracker (note: predates the IR/design.md exporters landing). |

*Reference implementation for every rule: [`components/v2/Button/`](../components/v2/Button/).*
