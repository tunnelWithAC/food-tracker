# 06 · Settings

**Implements:** PRD §7.6 Settings, §7.4 Target Macros, plus per-feature settings referenced from §7.1 and §7.5.
**Wireframe:** Section 1, "Settings — one section per feature" phone.

## Purpose

One collapsible section per feature area. Each section holds only the settings relevant to that feature.

## Layout

Top bar: `‹ Settings`, `border-bottom:2px ink`. Below, a stack of sections. The **active/expanded** section has a `2px ink` border; collapsed sections have `1.5px border-2` and a `›` chevron.

Sections (in wireframe order):

### Target Macros (expanded) — PRD §7.4

- Four stat tiles: **KCAL 2,100**, **P 140**, **C 210**, **F 70** (editable). The KCAL tile is emphasized (`1.5px ink`), macros lighter (`1.5px border-2`).
- Toggle: **Custom per day of week** (wireframe shows it ON). When ON, reveal a **Mon–Sun** row of small tiles each with its own target (`Mon 2,100 … Fri 2,300 · Sat 2,500 · Sun 2,300`); the selected day tile is `1.5px ink`.
- Footer note (exact copy): "Recurring weekly template · applies to all future weeks. Past days keep their original target."

**Behavior (critical — PRD §7.4):**
- Targets apply to **all days going forward** from when set; historical days are **never** retroactively changed — each day keeps whatever target was in effect when it occurred.
- Every target change (overall or per-day) is **stored with its date/time** so target history can be reconstructed. → the data model keeps a time-ordered list of target records, not a single mutable value (see `07-data-model.md`).
- Default: one target for every day. Custom per-day-of-week acts as a **recurring weekly template**: each new week reads whatever is currently saved, so editing the template auto-applies to all future weeks.

### Meal Tracking (expanded) — PRD §7.1

- **Timeline hours** stepper: `7am` **to** `10pm`, each a `− value +` control. This is the editable default timeline range consumed by `02-meal-tracking.md`.

### Meal Planning (collapsed) — chevron `›`.

### Shopping List (collapsed) — chevron `›`. (Shopping-mode/shelf-life live here when built; Post-MVP.)

### Weight Tracking

- **Unit** segmented control `kg | lb` (wireframe: `kg` selected). Consumed by `05-weight-tracking.md`.

## Notes

Collapsed sections just need to route/expand to their settings; only Target Macros, Meal Tracking (hours), and Weight (unit) have MVP-functional controls per the wireframe.
