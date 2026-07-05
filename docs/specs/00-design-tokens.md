# 00 · Design Tokens & App Shell

> Set these up first. Every other spec references these token names.

Source of truth: the wireframe's raw values in `reference/Food Tracker Wireframes.dc.html`. Map them into `tailwind.config` so screens use semantic classes, not magic numbers.

## Aesthetic in one line

Monochrome "ink on warm paper": near-black borders and text on off-white surfaces, one soft-yellow stat highlight, semantic green/red only for deltas. No gradients, no decorative shadows.

## Color tokens

| Token | Value | Usage |
|---|---|---|
| `ink` | `#2b2b2b` | Primary text, primary borders (2–2.5px), active nav, filled buttons |
| `ink-soft` | `#3a3a3a` | Food item names, macro protein segment |
| `paper` | `#ffffff` | Primary surface |
| `paper-2` | `#faf9f7` | Toolbar / pinned-search / secondary surface |
| `muted` | `#6b6863` | Secondary text |
| `faint` | `#9a968f` | Tertiary text, unit labels, inactive nav labels |
| `ghost` | `#bdbab5` | Empty-slot text, placeholders, strikethrough done items |
| `line` | `#e0ddd8` | Dashed row dividers |
| `line-2` | `#e4e1dc` | Solid light divider |
| `border-2` | `#d8d5d0` | Secondary container border (1.5px) |
| `border-3` | `#c9c6c1` | Card border on planner |
| `fill-track` | `#eceae6` | Progress-bar track |
| `stat` | `oklch(0.92 0.1 95)` | **Only** for calorie/target stat chips |
| `pos` | `oklch(0.6 0.13 150)` | Weight loss delta (down = good) |
| `alert` | `oklch(0.62 0.16 30)` | Cart count badge |

Macro bar segments (protein·carbs·fat), left→right: `#3a3a3a` / `#8a8a8a` / `#c8c6c2`. Segment flex ratios encode the P·C·F split.

## Typography

- **Product UI font:** system UI stack (`system-ui, -apple-system, Segoe UI, sans-serif`). This is what the wireframe uses for all in-product text.
- **`Caveat` (handwriting):** wireframe annotations ONLY — section headers, sticky-note callouts, screen labels. **Do not use in the product.**
- Scale seen in wireframes: day total `26px/700`, screen titles `15px/700`, food names `12–13px`, macro/meta `9–11px`, section eyebrows `10px/700` uppercase `letter-spacing:.5px`.

## Shape & border tokens

- Primary container: `2px`–`2.5px` solid `ink`, radius `10–12px`.
- Phone frame: `3px` solid `ink`, radius `34px` outer / `26px` inner screen.
- Secondary card: `1.5px` solid `border-2`/`border-3`, radius `7–8px`.
- Empty/add slots: `1.5px dashed ghost`.
- Row dividers: `1px dashed line`.
- Progress bar: height `8px`, radius `5px`, track `fill-track`, fill `ink`.
- Shadow: only soft container drop `0 3px 14px rgba(0,0,0,.12)` on top-level cards. Panels that slide in use `-8px 0 22px rgba(0,0,0,.14)`.

## App shell / responsive strategy

One codebase, responsive by breakpoint (PRD §6):
- **Mobile (`< md`):** single column, bottom nav bar, tracking + weight are primary.
- **Web (`>= md`/`lg`):** planner is the primary large-screen view, top-right nav.
- Settings is always a separate top-right ⚙ icon, never a main nav destination.

Persist all data locally (see `07-data-model.md`) — no backend in MVP.
