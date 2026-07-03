# 05 · Weight Tracking (mobile)

**Implements:** PRD §7.5 Weight Tracking.
**Wireframe:** Section 1, "Weight Tracking — one log / day" phone.

> PRD §7.5 is marked _Drafted — confirm_: single entry per day, unit configurable in Settings, simple list + trend view. Build as drafted unless the owner says otherwise.

## Purpose

Log body weight once per day; see recent trend and history.

## Layout (top → bottom)

1. **Top bar** — "Weight" title (left), ⚙ settings (right).
2. **Log today card** — `2px ink` border, radius 12. Eyebrow `TODAY · Tue Jun 24`. A large weight input (`74.2 kg`, `1.5px ink`, radius 8) beside a filled **Save** button (ink). Helper line: `One entry per day · editable`.
3. **Trend** — `LAST 14 DAYS` eyebrow; a line chart (single `ink` polyline, last point marked with a filled dot) inside a `1.5px line` box; x-axis end labels (`Jun 11` … `Jun 24`).
4. **History list** — `HISTORY` eyebrow; rows of `Day · Date` + `weight` + a delta chip. Delta down uses `pos` (green) `−0.3`; delta up uses `faint` `+0.1`.
5. **Bottom nav** — **Weight** active.

## Behavior

- **One entry per day** — logging again on the same day **edits** the existing entry rather than adding a second (per drafted spec + helper copy).
- **Unit** (kg/lb) comes from Settings (`06-settings.md`); display and input respect it.
- **Delta** = change vs the previous recorded day. Down = `pos`, up = neutral `faint` (matches wireframe; no red for weight gain).
- Trend chart plots the last 14 daily entries.

## States

- No entry today: input empty/placeholder, Save enabled once a value is entered.
- No history: hide trend + history, show only the log card.

## Chart note

The wireframe draws the line as an inline SVG placeholder. Implement with a real charting approach (or a simple SVG polyline) — keep it monochrome `ink`, no fills/gradients.
