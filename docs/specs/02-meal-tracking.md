# 02 · Meal Tracking (mobile) — core loop

**Implements:** PRD §7.1 Meal Tracking, §7.4 (day-vs-target display).
**Wireframe:** Section 1, "Meal Tracking — day timeline" phone.

## Purpose

Fast, real-time daily food logging on a phone: a timeline of the current day where the user adds foods/meals per hour and sees running totals against the day's target.

## Layout (top → bottom)

1. **Top bar** — `‹ Tue · Jun 24 ›` date stepper centered; ⚙ settings on the right. Prev/next arrows change the viewed day.
2. **Day total card** — `2px ink` border, radius 12. Shows `1,840 / 2,100 kcal · target`, a `88%` progress bar (fill `ink`, track `fill-track`), and a macro row `P 96/140 · C 180/210 · F 62/70`. The current/target and bar reflect **that day's** target (see §7.4 / `06-settings.md`).
3. **Timeline** — scrollable, 1-hour slots. Default range **7am–10pm** (editable in Settings, `06`). Each slot row:
   - Empty slot: `time` (`faint`) · em-dash · a `+` circle (ghost outline) to add.
   - Filled slot: bold `time` (38px wide) · a **stat chip** (yellow `stat`) with the slot's total kcal · a **macro bar** (P·C·F segments) · a filled `+` circle (ink) to add more. Below, one line per food: `Name · serving` on the left, `kcal · P.. C.. F..` (faint) on the right, indented to `padding-left:45px`.
   - Saved meals show a small `meal` tag chip next to the name (wireframe: "Chicken salad `meal`").
4. **Pinned search** — fixed above the nav, `border-top:2px ink`, `paper-2` surface: 🔍 + "Search food or meal…".
5. **Bottom nav** — see `01-navigation.md`, **Track** active.

## Behavior

- **Add (`+`)**: opens the shared add/search flow scoped to that hour slot. Same search component used by the planner.
- **Search ranking** (PRD §7.1): recency-based. Previously-tracked foods/meals rank above other text matches; among tracked items, most-recently-tracked first. Meal search matches meal name **and** its ingredient list.
- **Slot aggregation**: each slot line shows aggregated kcal + macros for that slot; day card aggregates all slots.
- **Timeline range edits** (PRD §7.1): narrowing the range in Settings does **not** hide already-logged entries outside the new range — they stay visible/editable for that day; new adds outside the range are disabled by default.

## States

- Empty day: every slot in em-dash state; day card reads `0 / <target>`.
- Over target: bar caps at 100%; consider ink-filled bar staying full (no new color introduced — monochrome).

## Copy

Use exact strings from the wireframe (`Tue · Jun 24`, `/ 2,100 kcal · target`, `Search food or meal…`, macro labels `P C F`).
