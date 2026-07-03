# 04 · Shopping List

**Implements:** PRD §7.3 Shopping List (MVP). §7.3.1 is Post-MVP.
**Wireframe:** Section 3 — "Right panel — grouped checklist" (Shop A) and "Items → meals → assign to days" (Shop B).

## Purpose

From the planner, generate the ingredients needed for the current plan; and (reverse flow) turn purchased items into meals assigned to future days.

## Entry point

The 🛒 cart icon **on the meal planning screen** opens a panel that **slides in from the right** over the (dimmed) planner. It is an overlay, not a separate route. Backdrop `rgba(40,38,34,.18)`; panel `border-left:2.5px ink`, shadow `-8px 0 22px rgba(0,0,0,.14)`.

## Panel A — grouped checklist (default)

Header: 🛒 + "Shopping List" wordmark + `✕` close.
Body: ingredients for the current plan, **grouped by aisle/category** (`PRODUCE`, `PROTEIN`, `GRAINS` … as 10px/700 uppercase eyebrows). Each row:
- Left checkbox (`16px`, `1.5px ink`, radius 4). Checked = filled ink box with `✓` white.
- Item name (checked = `ghost` + strikethrough).
- Quantity on the right in faint (`200 g`, `×7`, `500 g`).

Footer (**Post-MVP, render disabled/greyed**): a **"Shopping mode"** toggle with a `POST-MVP` tag. Do not build the behavior — show it inert or omit for MVP. Shelf-life estimation is also Post-MVP (PRD §7.3.1) — omit.

## Panel B — reverse flow: build meals from items

Header: "Build meals from items" + `✕`.
1. **SELECTED ITEMS** — chosen shopping items, each a checked row with a `− qty +` stepper (e.g. `Chicken breast 500 g`, `Basmati rice 330 g`). Quantity = the amount the user logged / OpenNutrition serving size (PRD §7.2).
2. **Split into N meals** control — `Split into [4 meals]`, with a computed hint `≈ 125g + 83g each` (portion = logged qty ÷ N).
3. **ASSIGN TO (next week)** — a row of day chips (Mon–Fri…); selected days highlighted with `stat` fill + `+1` count; unselected are `1.5px dashed`.
4. **Footer actions**: `💾 Save as meal` (secondary, opens Save modal) and `Create 4 → assign` (primary, ink filled).

### Save-as-meal modal

Centered modal over the panel (`rgba(40,38,34,.4)` backdrop). `2.5px ink` border, radius 12.
- Header "Save as meal" + `✕`.
- **MEAL NAME** text field (placeholder `e.g. Chicken & rice bowl`).
- Sub-line: `2 items · Chicken breast, Basmati rice`.
- Footer: `Cancel` (secondary) / `Save meal` (primary).
- The wireframe wires `openSaveModal` / `closeSaveModal` toggling `showSaveModal` — replicate as component state.

Saved meals become reusable meals (usable in tracking + planning search, per PRD glossary "Meal").

## Copy

Reuse exact strings and quantities from the wireframe.
