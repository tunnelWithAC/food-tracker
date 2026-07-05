# 03 · Meal Planning (web) — 7-day planner

**Implements:** PRD §7.2 Meal Planning.
**Wireframe:** Section 2, "7 columns (one per day)".

## Purpose

Visual, low-friction weekly planning on a large screen: the next 7 days side by side, each a column of planned meals with running totals against that day's target.

## Layout

Full-width card, `2.5px ink` border, radius 12.

1. **Top toolbar** (`paper-2`, `border-bottom:2px ink`): **Food Tracker** brand wordmark on the left; web nav on the right (`Tracking · Planning*(active) · Weight · 🛒(badge 9) · ⚙`). See `01-navigation.md`.
2. **Sub toolbar** (`border-bottom:1.5px line-2`): week range `Jun 24 – 30` on the left; **`Copy day ▾`** and **`Copy week ▾`** buttons on the right (bordered `1.5px ink`, radius 7).
3. **7 columns** (`display:flex; gap:8px; padding:14px`), one per day, equal width, `min-width:0`:
   - **Column header**: `border-bottom:2px ink`, day label `Mon 24` (700), then a **stat chip** with day total + `/ target` in faint (e.g. `1,840 / 2,100`). Days with no plan show `— / 2,300` in `ghost`.
   - **Meal cards**: `1.5px border-3` box, radius 7 — meal name (600) + a row of `kcal` (faint) and a small **macro bar**.
   - **Add slot**: `1.5px dashed ghost` box, `+ add meal` in faint.

Note the target differs per day where per-day-of-week targets are set (wireframe: Fri 2,300 / Sat 2,500 / Sun 2,300).

## Behavior

- **Add meal**: uses the **same add/search component** as tracking (`02-meal-tracking.md`). PRD §7.2.
- **Collapsed view**: when not being edited, a day's entry collapses to condensed meal name (or ingredient list) + overall stats — that's the default card shown.
- **Copy day / Copy week** (PRD §7.2): opens a small menu suggesting, in order: (1) next working day, (2) same day +1 week, (3) open date picker. Copying **appends** to the target — never overwrites existing entries.
- **Reverse build**: meals can also be created from the shopping list and assigned to days — see `04-shopping-list.md`.

## Out of scope

§7.2.1 "generate a plan directly from a shopping list" is **Future/TBD** — do not build.
