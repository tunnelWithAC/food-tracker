# Food Tracker MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Food Tracker MVP — a single-user responsive React + Tailwind web app for meal tracking (mobile), 7-day meal planning (web), shopping lists, weight tracking, and settings — from the design handoff in `design_handoff_food_tracker/`.

**Architecture:** One Vite + React + TypeScript SPA with client-side routing. All data persists to `localStorage` behind a tiny subscribe/`useSyncExternalStore` store module; all stats (slot/day/planner totals, shopping quantities, weight deltas) are pure derived computations over the entities in `specs/07-data-model.md`. Screens are thin views over the store + pure helpers.

**Tech Stack:** Vite, React 18+, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` tokens), react-router-dom, vitest + @testing-library/react + jsdom.

## Global Constraints

- All work on branch `feat/food-tracker-mvp`. Never commit to `master`.
- Monochrome "ink on warm paper" treatment only. Color tokens exactly as `specs/00-design-tokens.md`: `ink #2b2b2b`, `ink-soft #3a3a3a`, `paper #ffffff`, `paper-2 #faf9f7`, `muted #6b6863`, `faint #9a968f`, `ghost #bdbab5`, `line #e0ddd8`, `line-2 #e4e1dc`, `border-2 #d8d5d0`, `border-3 #c9c6c1`, `fill-track #eceae6`, `stat oklch(0.92 0.1 95)`, `pos oklch(0.6 0.13 150)`, `alert oklch(0.62 0.16 30)`. Macro bar segments left→right `#3a3a3a` / `#8a8a8a` / `#c8c6c2`.
- The `stat` yellow is used **only** for calorie/target stat chips (and the day-chip selection in the build-meals flow per wireframe). `pos` only for weight-loss deltas, `alert` only for the cart badge.
- **Do not ship the Caveat font.** Product UI uses `system-ui, -apple-system, "Segoe UI", sans-serif`. The one display-face use is the "Food Tracker" brand wordmark in the web toolbar — style it as italic cursive-ish via `font-family: 'Segoe Script', 'Bradley Hand', cursive` fallback stack, no webfont.
- No gradients; only two shadows allowed: cards `0 3px 14px rgba(0,0,0,.12)`, slide-in panel `-8px 0 22px rgba(0,0,0,.14)`.
- Exact copy from wireframes: `Search food or meal…`, `/ 2,100 kcal · target`, `One entry per day · editable`, `LAST 14 DAYS`, `HISTORY`, `+ add meal`, `Copy day ▾`, `Copy week ▾`, `Shopping List`, `Build meals from items`, `SELECTED ITEMS`, `ASSIGN TO (next week)`, `Save as meal`, `e.g. Chicken & rice bowl`, `Recurring weekly template · applies to all future weeks. Past days keep their original target.`
- MVP scope only: **no** Shopping Mode behavior (render toggle inert with `POST-MVP` tag), no shelf-life, no custom food entry, no AI, no auth/sync/offline, no "generate plan from shopping list" (§7.2.1).
- Dates are local-time `YYYY-MM-DD` strings; timestamps are ISO strings. IDs via `crypto.randomUUID()`.
- Derived totals are computed from seed food data — where wireframe placeholder totals are internally inconsistent (e.g. "420" chip over items summing 405), the derived number wins; keep item names/servings/copy faithful.
- Commits: conventional prefixes (`feat:`, `test:`, `chore:`), one commit per task minimum.
- Test command: `npx vitest run <file>`; full suite `npx vitest run`.

---

### Task 1: Scaffold app, Tailwind tokens, specs copied into repo

**Files:**
- Create: Vite scaffold at repo root (`package.json`, `vite.config.ts`, `index.html`, `tsconfig*.json`, `src/main.tsx`, `src/App.tsx`, `src/index.css`)
- Create: `docs/specs/` (copy of `design_handoff_food_tracker/specs/`)
- Delete: scaffold boilerplate (`src/App.css`, `src/assets/react.svg`, `public/vite.svg` references)

**Interfaces:**
- Produces: Tailwind theme tokens usable as `text-ink`, `bg-paper-2`, `border-line`, `bg-stat`, `text-pos`, `bg-alert`, `bg-fill-track`, etc. `npm run dev`, `npm run build`, `npx vitest run` all work.

- [ ] **Step 1: Scaffold Vite React-TS app in the repo root**

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install react-router-dom
npm install -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

(If `npm create vite` refuses a non-empty dir, scaffold into `tmp-scaffold/`, move contents up, delete `tmp-scaffold/`. Keep existing `PRD.md`, `README.md`, `design_handoff_food_tracker/`, `docs/`.)

- [ ] **Step 2: Wire Tailwind v4 + vitest into `vite.config.ts`**

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
})
```

Create `src/test-setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
```

Add to `tsconfig.app.json` `compilerOptions.types`: `["vitest/globals", "@testing-library/jest-dom"]`. Add script `"test": "vitest run"` to `package.json`.

- [ ] **Step 3: Replace `src/index.css` with Tailwind import + design tokens**

```css
@import "tailwindcss";

@theme {
  --color-ink: #2b2b2b;
  --color-ink-soft: #3a3a3a;
  --color-paper: #ffffff;
  --color-paper-2: #faf9f7;
  --color-muted: #6b6863;
  --color-faint: #9a968f;
  --color-ghost: #bdbab5;
  --color-line: #e0ddd8;
  --color-line-2: #e4e1dc;
  --color-border-2: #d8d5d0;
  --color-border-3: #c9c6c1;
  --color-fill-track: #eceae6;
  --color-stat: oklch(0.92 0.1 95);
  --color-pos: oklch(0.6 0.13 150);
  --color-alert: oklch(0.62 0.16 30);
  --color-macro-p: #3a3a3a;
  --color-macro-c: #8a8a8a;
  --color-macro-f: #c8c6c2;
  --font-sans: system-ui, -apple-system, "Segoe UI", sans-serif;
  --shadow-card: 0 3px 14px rgba(0, 0, 0, 0.12);
  --shadow-panel: -8px 0 22px rgba(0, 0, 0, 0.14);
}

body {
  @apply bg-paper-2 text-ink font-sans;
}
```

- [ ] **Step 4: Reduce `src/App.tsx` to a placeholder shell and delete boilerplate**

```tsx
export default function App() {
  return <div className="p-4 text-ink">Food Tracker</div>
}
```

Delete `src/App.css` and logo assets; set `<title>Food Tracker</title>` in `index.html`.

- [ ] **Step 5: Copy specs into the repo**

```bash
mkdir -p docs/specs
cp design_handoff_food_tracker/specs/*.md docs/specs/
```

- [ ] **Step 6: Verify build + dev server + empty test run**

Run: `npm run build` → succeeds. `npx vitest run` → "no test files found" is OK (exit 0 with `--passWithNoTests`; add that flag to the script). `npm run dev` renders "Food Tracker" on `bg-paper-2`.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS + Tailwind v4 app with design tokens; add specs to docs/

Stack: Vite, React 18, TypeScript, Tailwind CSS v4, react-router-dom, vitest."
```

---

### Task 2: Types + date utilities

**Files:**
- Create: `src/data/types.ts`, `src/data/dates.ts`
- Test: `src/data/dates.test.ts`

**Interfaces:**
- Produces (types consumed by every later task):

```ts
// src/data/types.ts
export interface MacroStats { kcal: number; protein: number; carbs: number; fat: number }

export type FoodCategory = 'PRODUCE' | 'PROTEIN' | 'GRAINS' | 'DAIRY' | 'OTHER'

export interface Food {
  id: string
  name: string
  servingSize: number              // amount perServing describes, in servingUnit
  servingUnit: 'g' | 'ml' | 'unit'
  category: FoodCategory
  perServing: MacroStats
}

export interface MealItem { foodId: string; quantity: number } // in the food's servingUnit
export interface Meal { id: string; name: string; items: MealItem[] }

export type EntryRef = { kind: 'food'; id: string } | { kind: 'meal'; id: string }

export interface LogEntry {
  id: string
  date: string        // YYYY-MM-DD local
  hourSlot: number    // 0–23
  ref: EntryRef
  quantity: number    // food: amount in servingUnit; meal: multiplier
  loggedAt: string    // ISO timestamp (search recency)
}

export interface PlannedEntry { id: string; date: string; ref: EntryRef; quantity: number }

export interface WeightEntry { date: string; valueKg: number }

export interface TargetRecord {
  setAt: string                    // ISO timestamp
  scope: 'all' | 'dow'
  dayOfWeek?: number               // 0=Sun … 6=Sat when scope='dow'
  targets: MacroStats
}

export interface Settings {
  timelineRange: { startHour: number; endHour: number }  // default 7 / 22
  weightUnit: 'kg' | 'lb'
  customPerDay: boolean
}

export interface AppState {
  foods: Food[]
  meals: Meal[]
  logEntries: LogEntry[]
  plannedEntries: PlannedEntry[]
  weightEntries: WeightEntry[]
  targetRecords: TargetRecord[]
  settings: Settings
}
```

- Produces (`src/data/dates.ts`): `parseISO(iso): Date`, `toISODate(d): string`, `todayISO(): string`, `addDays(iso, n): string`, `dayOfWeek(iso): number`, `formatStepper(iso): string` (`Tue · Jun 24`), `formatDayCol(iso): string` (`Mon 24`), `formatWeekRange(startIso): string` (`Jun 24 – 30`), `formatHour(h): string` (`7am`, `12:00` style below), `formatSlot(h): string` (`8:00`, `15:00`).

- [ ] **Step 1: Write failing tests**

```ts
// src/data/dates.test.ts
import { addDays, dayOfWeek, formatStepper, formatDayCol, formatWeekRange, formatSlot, formatHour, toISODate, parseISO } from './dates'

test('addDays crosses month boundaries', () => {
  expect(addDays('2026-06-30', 1)).toBe('2026-07-01')
  expect(addDays('2026-07-01', -1)).toBe('2026-06-30')
})

test('dayOfWeek: 2026-07-03 is a Friday', () => {
  expect(dayOfWeek('2026-07-03')).toBe(5)
})

test('formatters match wireframe copy', () => {
  expect(formatStepper('2025-06-24')).toBe('Tue · Jun 24')
  expect(formatDayCol('2025-06-23')).toBe('Mon 23')
  expect(formatWeekRange('2025-06-24')).toBe('Jun 24 – 30')
  expect(formatSlot(8)).toBe('8:00')
  expect(formatSlot(15)).toBe('15:00')
  expect(formatHour(7)).toBe('7am')
  expect(formatHour(22)).toBe('10pm')
  expect(formatHour(12)).toBe('12pm')
})

test('parse/format roundtrip in local time', () => {
  expect(toISODate(parseISO('2026-02-01'))).toBe('2026-02-01')
})
```

- [ ] **Step 2: Run to verify failure** — `npx vitest run src/data/dates.test.ts` → FAIL (module not found).

- [ ] **Step 3: Implement**

```ts
// src/data/dates.ts
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toISODate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function addDays(iso: string, n: number): string {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function dayOfWeek(iso: string): number {
  return parseISO(iso).getDay()
}

export function formatStepper(iso: string): string {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]} · ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export function formatDayCol(iso: string): string {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]} ${d.getDate()}`
}

export function formatWeekRange(startIso: string): string {
  const a = parseISO(startIso)
  const b = parseISO(addDays(startIso, 6))
  const end = a.getMonth() === b.getMonth() ? `${b.getDate()}` : `${MONTHS[b.getMonth()]} ${b.getDate()}`
  return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${end}`
}

export function formatSlot(h: number): string {
  return `${h}:00`
}

export function formatHour(h: number): string {
  if (h === 0) return '12am'
  if (h < 12) return `${h}am`
  if (h === 12) return '12pm'
  return `${h - 12}pm`
}
```

Create `src/data/types.ts` with the interfaces from the block above (verbatim).

- [ ] **Step 4: Run tests** — `npx vitest run src/data/dates.test.ts` → PASS.

- [ ] **Step 5: Commit** — `git add src/data && git commit -m "feat: add core data types and date utilities"`

---

### Task 3: Stats aggregation helpers

**Files:**
- Create: `src/data/stats.ts`
- Test: `src/data/stats.test.ts`

**Interfaces:**
- Consumes: types from Task 2.
- Produces:

```ts
export const zeroStats: MacroStats
export interface Db { foods: Record<string, Food>; meals: Record<string, Meal> }
export function makeDb(foods: Food[], meals: Meal[]): Db
export function addStats(a: MacroStats, b: MacroStats): MacroStats
export function scaleStats(s: MacroStats, f: number): MacroStats
export function statsForFood(food: Food, quantity: number): MacroStats
export function statsForMeal(meal: Meal, db: Db, multiplier?: number): MacroStats
export function statsForRef(ref: EntryRef, quantity: number, db: Db): MacroStats
export function totalStats(entries: { ref: EntryRef; quantity: number }[], db: Db): MacroStats
export function round(s: MacroStats): MacroStats   // integer-rounded for display
```

- [ ] **Step 1: Write failing tests**

```ts
// src/data/stats.test.ts
import { makeDb, statsForFood, statsForMeal, statsForRef, totalStats, round } from './stats'
import type { Food, Meal } from './types'

const oats: Food = { id: 'oats', name: 'Rolled oats', servingSize: 80, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 300, protein: 10, carbs: 50, fat: 6 } }
const banana: Food = { id: 'banana', name: 'Banana', servingSize: 1, servingUnit: 'unit', category: 'PRODUCE', perServing: { kcal: 105, protein: 1, carbs: 27, fat: 0 } }
const breakfast: Meal = { id: 'bfast', name: 'Oats + banana', items: [{ foodId: 'oats', quantity: 80 }, { foodId: 'banana', quantity: 1 }] }
const db = makeDb([oats, banana], [breakfast])

test('food stats scale by quantity / servingSize', () => {
  expect(statsForFood(oats, 80).kcal).toBe(300)
  expect(statsForFood(oats, 40).kcal).toBe(150)
})

test('meal stats sum items and scale by multiplier', () => {
  expect(statsForMeal(breakfast, db).kcal).toBe(405)
  expect(statsForMeal(breakfast, db, 2).kcal).toBe(810)
})

test('statsForRef dispatches on kind and tolerates dangling ids', () => {
  expect(statsForRef({ kind: 'food', id: 'banana' }, 2, db).kcal).toBe(210)
  expect(statsForRef({ kind: 'meal', id: 'nope' }, 1, db).kcal).toBe(0)
})

test('totalStats aggregates and round() floors noise', () => {
  const total = totalStats([
    { ref: { kind: 'food', id: 'oats' }, quantity: 80 },
    { ref: { kind: 'meal', id: 'bfast' }, quantity: 1 },
  ], db)
  expect(round(total)).toEqual({ kcal: 705, protein: 21, carbs: 127, fat: 12 })
})
```

- [ ] **Step 2: Run to verify failure** — `npx vitest run src/data/stats.test.ts` → FAIL.

- [ ] **Step 3: Implement**

```ts
// src/data/stats.ts
import type { MacroStats, Food, Meal, EntryRef } from './types'

export const zeroStats: MacroStats = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

export interface Db { foods: Record<string, Food>; meals: Record<string, Meal> }

export function makeDb(foods: Food[], meals: Meal[]): Db {
  return {
    foods: Object.fromEntries(foods.map(f => [f.id, f])),
    meals: Object.fromEntries(meals.map(m => [m.id, m])),
  }
}

export function addStats(a: MacroStats, b: MacroStats): MacroStats {
  return { kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat }
}

export function scaleStats(s: MacroStats, f: number): MacroStats {
  return { kcal: s.kcal * f, protein: s.protein * f, carbs: s.carbs * f, fat: s.fat * f }
}

export function statsForFood(food: Food, quantity: number): MacroStats {
  return scaleStats(food.perServing, quantity / food.servingSize)
}

export function statsForMeal(meal: Meal, db: Db, multiplier = 1): MacroStats {
  const total = meal.items.reduce((acc, it) => {
    const food = db.foods[it.foodId]
    return food ? addStats(acc, statsForFood(food, it.quantity)) : acc
  }, zeroStats)
  return scaleStats(total, multiplier)
}

export function statsForRef(ref: EntryRef, quantity: number, db: Db): MacroStats {
  if (ref.kind === 'food') {
    const f = db.foods[ref.id]
    return f ? statsForFood(f, quantity) : zeroStats
  }
  const m = db.meals[ref.id]
  return m ? statsForMeal(m, db, quantity) : zeroStats
}

export function totalStats(entries: { ref: EntryRef; quantity: number }[], db: Db): MacroStats {
  return entries.reduce((acc, e) => addStats(acc, statsForRef(e.ref, e.quantity, db)), zeroStats)
}

export function round(s: MacroStats): MacroStats {
  return { kcal: Math.round(s.kcal), protein: Math.round(s.protein), carbs: Math.round(s.carbs), fat: Math.round(s.fat) }
}
```

- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: add pure stats aggregation helpers"`

---

### Task 4: Target resolution (time-versioned, append-only)

**Files:**
- Create: `src/data/targets.ts`
- Test: `src/data/targets.test.ts`

**Interfaces:**
- Consumes: `TargetRecord`, `MacroStats`, `dayOfWeek`.
- Produces:

```ts
export const DEFAULT_TARGET: MacroStats  // { kcal: 2100, protein: 140, carbs: 210, fat: 70 }
export function resolveTarget(records: TargetRecord[], dateISO: string): MacroStats
```

Resolution rule (specs/06 + 07): among records with `setAt` on-or-before the END of `dateISO` (local `T23:59:59.999`) whose scope matches (`'all'`, or `'dow'` with `dayOfWeek === dayOfWeek(dateISO)`), pick the one with the latest `setAt`. No match → `DEFAULT_TARGET`. Never mutate/delete records. (Latest-wins makes toggling custom-per-day on/off work: turning it ON appends 7 `dow` records, turning it OFF appends one newer `all` record — see Task 15.)

- [ ] **Step 1: Write failing tests**

```ts
// src/data/targets.test.ts
import { resolveTarget, DEFAULT_TARGET } from './targets'
import type { TargetRecord } from './types'

const t = (kcal: number) => ({ kcal, protein: 140, carbs: 210, fat: 70 })

test('no records -> default target', () => {
  expect(resolveTarget([], '2026-07-03')).toEqual(DEFAULT_TARGET)
})

test('latest matching record wins; dow matches only its weekday', () => {
  const records: TargetRecord[] = [
    { setAt: '2026-01-01T10:00:00.000Z', scope: 'all', targets: t(2100) },
    { setAt: '2026-02-01T10:00:00.000Z', scope: 'dow', dayOfWeek: 6, targets: t(2500) }, // Sat
  ]
  expect(resolveTarget(records, '2026-07-04').kcal).toBe(2500) // Saturday
  expect(resolveTarget(records, '2026-07-03').kcal).toBe(2100) // Friday
})

test('historical days keep the target in effect then', () => {
  const records: TargetRecord[] = [
    { setAt: '2026-06-01T10:00:00.000Z', scope: 'all', targets: t(2100) },
    { setAt: '2026-07-01T10:00:00.000Z', scope: 'all', targets: t(1900) },
  ]
  expect(resolveTarget(records, '2026-06-15').kcal).toBe(2100)
  expect(resolveTarget(records, '2026-07-02').kcal).toBe(1900)
})

test('a newer all record overrides older dow records (custom toggled off)', () => {
  const records: TargetRecord[] = [
    { setAt: '2026-06-01T10:00:00.000Z', scope: 'dow', dayOfWeek: 6, targets: t(2500) },
    { setAt: '2026-06-20T10:00:00.000Z', scope: 'all', targets: t(2000) },
  ]
  expect(resolveTarget(records, '2026-07-04').kcal).toBe(2000) // Saturday, but all is newer
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.

- [ ] **Step 3: Implement**

```ts
// src/data/targets.ts
import type { MacroStats, TargetRecord } from './types'
import { dayOfWeek, parseISO } from './dates'

export const DEFAULT_TARGET: MacroStats = { kcal: 2100, protein: 140, carbs: 210, fat: 70 }

export function resolveTarget(records: TargetRecord[], dateISO: string): MacroStats {
  const dow = dayOfWeek(dateISO)
  const end = parseISO(dateISO)
  end.setHours(23, 59, 59, 999)
  const matching = records.filter(r =>
    new Date(r.setAt).getTime() <= end.getTime() &&
    (r.scope === 'all' || r.dayOfWeek === dow),
  )
  if (matching.length === 0) return DEFAULT_TARGET
  return matching.reduce((a, b) => (a.setAt >= b.setAt ? a : b)).targets
}
```

- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: add append-only target record resolution"`

---

### Task 5: Search with recency ranking

**Files:**
- Create: `src/data/search.ts`
- Test: `src/data/search.test.ts`

**Interfaces:**
- Consumes: `Food`, `Meal`, `LogEntry`, `EntryRef`, `makeDb`.
- Produces:

```ts
export interface SearchResult { ref: EntryRef; name: string }
export function refKey(ref: EntryRef): string                       // 'food:oats'
export function lastTrackedMap(entries: LogEntry[]): Map<string, string>  // refKey -> latest loggedAt
export function searchItems(query: string, foods: Food[], meals: Meal[], logEntries: LogEntry[]): SearchResult[]
```

Rules (PRD §7.1 / specs/02): case-insensitive substring match; meals match on name **or any ingredient food name**; previously tracked results rank above untracked, ordered by most recent `loggedAt` first; untracked ties broken alphabetically. Empty/whitespace query → `[]`.

- [ ] **Step 1: Write failing tests**

```ts
// src/data/search.test.ts
import { searchItems } from './search'
import type { Food, Meal, LogEntry } from './types'

const foods: Food[] = [
  { id: 'chicken', name: 'Chicken breast', servingSize: 100, servingUnit: 'g', category: 'PROTEIN', perServing: { kcal: 165, protein: 31, carbs: 0, fat: 4 } },
  { id: 'rice', name: 'Basmati rice', servingSize: 100, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 130, protein: 3, carbs: 28, fat: 0 } },
]
const meals: Meal[] = [
  { id: 'ricechicken', name: 'Rice + chicken', items: [{ foodId: 'rice', quantity: 300 }, { foodId: 'chicken', quantity: 200 }] },
  { id: 'salad', name: 'Chicken salad', items: [{ foodId: 'chicken', quantity: 200 }] },
]
const log = (id: string, ref: LogEntry['ref'], loggedAt: string): LogEntry =>
  ({ id, date: '2026-07-01', hourSlot: 12, ref, quantity: 1, loggedAt })

test('empty query returns nothing', () => {
  expect(searchItems('  ', foods, meals, [])).toEqual([])
})

test('meals match by ingredient name too', () => {
  const names = searchItems('basmati', foods, meals, []).map(r => r.name)
  expect(names).toContain('Rice + chicken')
  expect(names).toContain('Basmati rice')
})

test('tracked items rank above untracked, most recent first', () => {
  const entries = [
    log('1', { kind: 'meal', id: 'salad' }, '2026-06-30T12:00:00.000Z'),
    log('2', { kind: 'food', id: 'chicken' }, '2026-07-01T08:00:00.000Z'),
  ]
  const names = searchItems('chicken', foods, meals, entries).map(r => r.name)
  expect(names).toEqual(['Chicken breast', 'Chicken salad', 'Rice + chicken'])
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.

- [ ] **Step 3: Implement**

```ts
// src/data/search.ts
import type { Food, Meal, LogEntry, EntryRef } from './types'

export interface SearchResult { ref: EntryRef; name: string }

export function refKey(ref: EntryRef): string {
  return `${ref.kind}:${ref.id}`
}

export function lastTrackedMap(entries: LogEntry[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const e of entries) {
    const k = refKey(e.ref)
    const prev = map.get(k)
    if (!prev || e.loggedAt > prev) map.set(k, e.loggedAt)
  }
  return map
}

export function searchItems(query: string, foods: Food[], meals: Meal[], logEntries: LogEntry[]): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const foodById = Object.fromEntries(foods.map(f => [f.id, f]))

  const results: SearchResult[] = [
    ...foods
      .filter(f => f.name.toLowerCase().includes(q))
      .map(f => ({ ref: { kind: 'food' as const, id: f.id }, name: f.name })),
    ...meals
      .filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.items.some(it => foodById[it.foodId]?.name.toLowerCase().includes(q)))
      .map(m => ({ ref: { kind: 'meal' as const, id: m.id }, name: m.name })),
  ]

  const last = lastTrackedMap(logEntries)
  return results.sort((a, b) => {
    const la = last.get(refKey(a.ref))
    const lb = last.get(refKey(b.ref))
    if (la && lb) return lb.localeCompare(la)
    if (la) return -1
    if (lb) return 1
    return a.name.localeCompare(b.name)
  })
}
```

- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: add food/meal search with recency-based ranking"`

---

### Task 6: Planner copy helpers (append-only)

**Files:**
- Create: `src/data/planner.ts`
- Test: `src/data/planner.test.ts`

**Interfaces:**
- Consumes: `PlannedEntry`, `addDays`, `dayOfWeek`.
- Produces:

```ts
export function nextWorkingDay(fromISO: string): string      // skips Sat(6)/Sun(0)
export function sameDayNextWeek(fromISO: string): string     // +7 days
export function copyDay(planned: PlannedEntry[], fromISO: string, toISO: string): PlannedEntry[]   // NEW entries to append (fresh ids)
export function copyWeek(planned: PlannedEntry[], fromStartISO: string, toStartISO: string): PlannedEntry[]
```

- [ ] **Step 1: Write failing tests**

```ts
// src/data/planner.test.ts
import { nextWorkingDay, sameDayNextWeek, copyDay, copyWeek } from './planner'
import type { PlannedEntry } from './types'

const entry = (id: string, date: string): PlannedEntry =>
  ({ id, date, ref: { kind: 'meal', id: 'm1' }, quantity: 1 })

test('nextWorkingDay skips weekends', () => {
  expect(nextWorkingDay('2026-07-03')).toBe('2026-07-06') // Fri -> Mon
  expect(nextWorkingDay('2026-07-01')).toBe('2026-07-02') // Wed -> Thu
})

test('sameDayNextWeek adds 7 days', () => {
  expect(sameDayNextWeek('2026-07-03')).toBe('2026-07-10')
})

test('copyDay clones with new ids and target date (append semantics)', () => {
  const src = [entry('a', '2026-07-01'), entry('b', '2026-07-02')]
  const copies = copyDay(src, '2026-07-01', '2026-07-05')
  expect(copies).toHaveLength(1)
  expect(copies[0].date).toBe('2026-07-05')
  expect(copies[0].id).not.toBe('a')
})

test('copyWeek maps each of 7 offsets', () => {
  const src = [entry('a', '2026-07-01'), entry('b', '2026-07-07')]
  const copies = copyWeek(src, '2026-07-01', '2026-07-08')
  expect(copies.map(c => c.date).sort()).toEqual(['2026-07-08', '2026-07-14'])
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.

- [ ] **Step 3: Implement**

```ts
// src/data/planner.ts
import type { PlannedEntry } from './types'
import { addDays, dayOfWeek } from './dates'

export function nextWorkingDay(fromISO: string): string {
  let d = addDays(fromISO, 1)
  while (dayOfWeek(d) === 0 || dayOfWeek(d) === 6) d = addDays(d, 1)
  return d
}

export function sameDayNextWeek(fromISO: string): string {
  return addDays(fromISO, 7)
}

export function copyDay(planned: PlannedEntry[], fromISO: string, toISO: string): PlannedEntry[] {
  return planned
    .filter(p => p.date === fromISO)
    .map(p => ({ ...p, id: crypto.randomUUID(), date: toISO }))
}

export function copyWeek(planned: PlannedEntry[], fromStartISO: string, toStartISO: string): PlannedEntry[] {
  const out: PlannedEntry[] = []
  for (let i = 0; i < 7; i++) {
    out.push(...copyDay(planned, addDays(fromStartISO, i), addDays(toStartISO, i)))
  }
  return out
}
```

- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: add copy day/week planner helpers with append semantics"`

---

### Task 7: Shopping list derivation

**Files:**
- Create: `src/data/shopping.ts`
- Test: `src/data/shopping.test.ts`

**Interfaces:**
- Consumes: `PlannedEntry`, `Db`, `Food`, `FoodCategory`.
- Produces:

```ts
export interface ShoppingItem { foodId: string; name: string; category: FoodCategory; quantity: number; unit: Food['servingUnit'] }
export function shoppingListForPlan(planned: PlannedEntry[], db: Db): ShoppingItem[]
export function groupByCategory(items: ShoppingItem[]): [FoodCategory, ShoppingItem[]][] // PRODUCE, PROTEIN, GRAINS, DAIRY, OTHER order
export function formatQty(item: ShoppingItem): string   // '200 g' | '×7' | '330 ml'
```

Aggregates food quantities across all planned entries (expanding meals × multiplier), one row per food.

- [ ] **Step 1: Write failing tests**

```ts
// src/data/shopping.test.ts
import { shoppingListForPlan, groupByCategory, formatQty } from './shopping'
import { makeDb } from './stats'
import type { Food, Meal, PlannedEntry } from './types'

const chicken: Food = { id: 'chicken', name: 'Chicken breast', servingSize: 100, servingUnit: 'g', category: 'PROTEIN', perServing: { kcal: 165, protein: 31, carbs: 0, fat: 4 } }
const rice: Food = { id: 'rice', name: 'Basmati rice', servingSize: 100, servingUnit: 'g', category: 'GRAINS', perServing: { kcal: 130, protein: 3, carbs: 28, fat: 0 } }
const banana: Food = { id: 'banana', name: 'Banana', servingSize: 1, servingUnit: 'unit', category: 'PRODUCE', perServing: { kcal: 105, protein: 1, carbs: 27, fat: 0 } }
const meal: Meal = { id: 'rc', name: 'Rice + chicken', items: [{ foodId: 'rice', quantity: 150 }, { foodId: 'chicken', quantity: 100 }] }
const db = makeDb([chicken, rice, banana], [meal])

test('aggregates across entries, expanding meals by multiplier', () => {
  const planned: PlannedEntry[] = [
    { id: '1', date: '2026-07-03', ref: { kind: 'meal', id: 'rc' }, quantity: 2 },
    { id: '2', date: '2026-07-04', ref: { kind: 'food', id: 'chicken' }, quantity: 300 },
    { id: '3', date: '2026-07-04', ref: { kind: 'food', id: 'banana' }, quantity: 7 },
  ]
  const items = shoppingListForPlan(planned, db)
  expect(items.find(i => i.foodId === 'chicken')?.quantity).toBe(500)
  expect(items.find(i => i.foodId === 'rice')?.quantity).toBe(300)
  expect(formatQty(items.find(i => i.foodId === 'banana')!)).toBe('×7')
  expect(formatQty(items.find(i => i.foodId === 'chicken')!)).toBe('500 g')
})

test('groups by category in aisle order', () => {
  const items = shoppingListForPlan(
    [{ id: '1', date: '2026-07-03', ref: { kind: 'meal', id: 'rc' }, quantity: 1 },
     { id: '2', date: '2026-07-03', ref: { kind: 'food', id: 'banana' }, quantity: 1 }], db)
  expect(groupByCategory(items).map(([c]) => c)).toEqual(['PRODUCE', 'PROTEIN', 'GRAINS'])
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.

- [ ] **Step 3: Implement**

```ts
// src/data/shopping.ts
import type { PlannedEntry, Food, FoodCategory } from './types'
import type { Db } from './stats'

export interface ShoppingItem {
  foodId: string
  name: string
  category: FoodCategory
  quantity: number
  unit: Food['servingUnit']
}

const CATEGORY_ORDER: FoodCategory[] = ['PRODUCE', 'PROTEIN', 'GRAINS', 'DAIRY', 'OTHER']

export function shoppingListForPlan(planned: PlannedEntry[], db: Db): ShoppingItem[] {
  const totals = new Map<string, number>()
  const add = (foodId: string, qty: number) => totals.set(foodId, (totals.get(foodId) ?? 0) + qty)

  for (const p of planned) {
    if (p.ref.kind === 'food') {
      add(p.ref.id, p.quantity)
    } else {
      db.meals[p.ref.id]?.items.forEach(it => add(it.foodId, it.quantity * p.quantity))
    }
  }

  return [...totals.entries()]
    .flatMap(([foodId, quantity]) => {
      const f = db.foods[foodId]
      return f ? [{ foodId, name: f.name, category: f.category, quantity, unit: f.servingUnit }] : []
    })
    .sort((a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
      a.name.localeCompare(b.name))
}

export function groupByCategory(items: ShoppingItem[]): [FoodCategory, ShoppingItem[]][] {
  return CATEGORY_ORDER
    .map(c => [c, items.filter(i => i.category === c)] as [FoodCategory, ShoppingItem[]])
    .filter(([, group]) => group.length > 0)
}

export function formatQty(item: ShoppingItem): string {
  return item.unit === 'unit' ? `×${item.quantity}` : `${item.quantity} ${item.unit}`
}
```

- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: derive grouped shopping list from meal plan"`

---

### Task 8: Weight helpers

**Files:**
- Create: `src/data/weight.ts`
- Test: `src/data/weight.test.ts`

**Interfaces:**
- Consumes: `WeightEntry`.
- Produces:

```ts
export function upsertWeight(entries: WeightEntry[], date: string, valueKg: number): WeightEntry[] // sorted asc, one per day
export function weightDelta(sortedEntries: WeightEntry[], date: string): number | null // vs previous recorded day, 1dp
export function toDisplay(valueKg: number, unit: 'kg' | 'lb'): number   // 1dp
export function fromDisplay(value: number, unit: 'kg' | 'lb'): number   // -> kg
```

- [ ] **Step 1: Write failing tests**

```ts
// src/data/weight.test.ts
import { upsertWeight, weightDelta, toDisplay, fromDisplay } from './weight'

test('upsert replaces same-day entry (one entry per day)', () => {
  let entries = upsertWeight([], '2026-07-01', 74.5)
  entries = upsertWeight(entries, '2026-07-02', 74.2)
  entries = upsertWeight(entries, '2026-07-02', 74.3)
  expect(entries).toHaveLength(2)
  expect(entries[1]).toEqual({ date: '2026-07-02', valueKg: 74.3 })
})

test('delta vs previous recorded day; first entry has none', () => {
  const entries = [
    { date: '2026-06-30', valueKg: 74.6 },
    { date: '2026-07-02', valueKg: 74.3 },
  ]
  expect(weightDelta(entries, '2026-06-30')).toBeNull()
  expect(weightDelta(entries, '2026-07-02')).toBe(-0.3)
})

test('kg/lb conversion round-trips to 1dp', () => {
  expect(toDisplay(74.2, 'kg')).toBe(74.2)
  expect(toDisplay(74.2, 'lb')).toBe(163.6)
  expect(fromDisplay(163.6, 'lb')).toBeCloseTo(74.2, 1)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.

- [ ] **Step 3: Implement**

```ts
// src/data/weight.ts
import type { WeightEntry } from './types'

const KG_PER_LB = 0.45359237

export function upsertWeight(entries: WeightEntry[], date: string, valueKg: number): WeightEntry[] {
  return [...entries.filter(e => e.date !== date), { date, valueKg }]
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function weightDelta(sortedEntries: WeightEntry[], date: string): number | null {
  const idx = sortedEntries.findIndex(e => e.date === date)
  if (idx <= 0) return null
  return +(sortedEntries[idx].valueKg - sortedEntries[idx - 1].valueKg).toFixed(1)
}

export function toDisplay(valueKg: number, unit: 'kg' | 'lb'): number {
  return unit === 'kg' ? +valueKg.toFixed(1) : +(valueKg / KG_PER_LB).toFixed(1)
}

export function fromDisplay(value: number, unit: 'kg' | 'lb'): number {
  return unit === 'kg' ? value : value * KG_PER_LB
}
```

- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: add weight upsert, delta, and unit conversion helpers"`

---

### Task 9: Store + seed data

**Files:**
- Create: `src/data/store.ts`, `src/data/seed.ts`
- Test: `src/data/store.test.ts`

**Interfaces:**
- Consumes: everything above.
- Produces (used by all screens):

```ts
// store.ts
export function getState(): AppState
export function setState(update: (s: AppState) => AppState): void   // persists to localStorage 'food-tracker:v1'
export function subscribe(listener: () => void): () => void
export function useAppState(): AppState                              // useSyncExternalStore hook
export function resetForTests(state: AppState): void                 // test-only helper
// action helpers (each a thin setState wrapper):
export function addLogEntry(date: string, hourSlot: number, ref: EntryRef, quantity: number): void
export function removeLogEntry(id: string): void
export function addPlannedEntry(date: string, ref: EntryRef, quantity: number): void
export function appendPlannedEntries(entries: PlannedEntry[]): void
export function saveMeal(name: string, items: MealItem[]): Meal      // returns created meal
export function logWeight(date: string, valueKg: number): void       // upsert
export function appendTargetRecords(records: TargetRecord[]): void
export function updateSettings(patch: Partial<Settings>): void

// seed.ts
export function seedState(todayIso: string): AppState
```

Seed contents (wireframe-faithful names/servings; totals derive):
- Foods: `rolled-oats` (GRAINS, 80 g, 300/10/50/6), `banana` (PRODUCE, 1 unit, 105/1/27/0), `chicken-breast` (PROTEIN, 100 g, 165/31/0/4), `mixed-salad` (PRODUCE, 100 g, 80/2/6/6), `basmati-rice` (GRAINS, 100 g, 130/3/28/0), `salmon-fillet` (PROTEIN, 100 g, 208/20/0/13), `greek-yogurt` (DAIRY, 200 g, 220/20/9/11).
- Meals: `oats-banana` "Oats + banana" [oats 80 g, banana ×1]; `chicken-salad` "Chicken salad" [chicken 200 g, mixed-salad 200 g]; `rice-chicken` "Rice + chicken" [rice 300 g, chicken 200 g].
- Log entries (for `todayIso`): 8:00 → oats 80 g + banana ×1 (individually), 12:00 → chicken-salad ×1.
- Planned entries: today → oats-banana ×1 + chicken-salad ×1; today+1 → greek-yogurt 200 g + rice-chicken ×1; today+2 → rice-chicken ×1; today+3 → rice-chicken ×1; today+4..6 empty.
- Target records (`setAt` = `todayIso` minus 30 days, `T09:00:00`): one `all` 2100/140/210/70, plus `dow` records — Mon–Thu 2100, Fri 2300, Sat 2500, Sun 2300 (protein/carbs/fat 140/210/70 for all).
- Weights: 14 daily entries ending today; last four (oldest→newest) 74.6, 74.4, 74.5, 74.2; the 10 before alternate 75.3, 75.1, 75.2, 75.0, 74.9, 75.0, 74.8, 74.9, 74.7, 74.8.
- Settings: `{ timelineRange: { startHour: 7, endHour: 22 }, weightUnit: 'kg', customPerDay: true }`.

- [ ] **Step 1: Write failing tests**

```ts
// src/data/store.test.ts
import { seedState } from './seed'
import { resetForTests, getState, addLogEntry, saveMeal, logWeight, appendPlannedEntries } from './store'
import { copyDay } from './planner'

beforeEach(() => {
  localStorage.clear()
  resetForTests(seedState('2026-07-03'))
})

test('seed renders a populated day and week', () => {
  const s = getState()
  expect(s.foods.length).toBe(7)
  expect(s.meals.length).toBe(3)
  expect(s.logEntries.filter(e => e.date === '2026-07-03').length).toBe(3)
  expect(s.plannedEntries.some(p => p.date === '2026-07-04')).toBe(true)
  expect(s.weightEntries.length).toBe(14)
  expect(s.settings.customPerDay).toBe(true)
})

test('actions persist to localStorage', () => {
  addLogEntry('2026-07-03', 15, { kind: 'food', id: 'banana' }, 1)
  const raw = JSON.parse(localStorage.getItem('food-tracker:v1')!)
  expect(raw.logEntries.some((e: any) => e.hourSlot === 15)).toBe(true)
})

test('saveMeal returns the created meal; copyDay appends', () => {
  const meal = saveMeal('Chicken & rice bowl', [{ foodId: 'chicken-breast', quantity: 125 }])
  expect(getState().meals.map(m => m.id)).toContain(meal.id)
  const before = getState().plannedEntries.length
  appendPlannedEntries(copyDay(getState().plannedEntries, '2026-07-03', '2026-07-10'))
  expect(getState().plannedEntries.length).toBe(before + 2)
})

test('logWeight upserts same-day', () => {
  logWeight('2026-07-03', 74.0)
  logWeight('2026-07-03', 74.1)
  expect(getState().weightEntries.filter(w => w.date === '2026-07-03')).toHaveLength(1)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.

- [ ] **Step 3: Implement `seed.ts`** — build the exact `AppState` literal described above (use `addDays(todayIso, n)` for dates; log entries get `loggedAt: \`${date}T${String(hourSlot).padStart(2,'0')}:00:00.000Z\``; ids like `'seed-log-1'` are fine for seed rows).

- [ ] **Step 4: Implement `store.ts`**

```ts
// src/data/store.ts
import { useSyncExternalStore } from 'react'
import type { AppState, EntryRef, Meal, MealItem, PlannedEntry, Settings, TargetRecord } from './types'
import { seedState } from './seed'
import { upsertWeight } from './weight'
import { todayISO } from './dates'

const KEY = 'food-tracker:v1'

function load(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as AppState) : null
  } catch {
    return null
  }
}

let state: AppState = load() ?? seedState(todayISO())
const listeners = new Set<() => void>()

export function getState(): AppState {
  return state
}

export function setState(update: (s: AppState) => AppState): void {
  state = update(state)
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach(l => l())
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState)
}

export function resetForTests(next: AppState): void {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach(l => l())
}

export function addLogEntry(date: string, hourSlot: number, ref: EntryRef, quantity: number): void {
  setState(s => ({
    ...s,
    logEntries: [...s.logEntries, { id: crypto.randomUUID(), date, hourSlot, ref, quantity, loggedAt: new Date().toISOString() }],
  }))
}

export function removeLogEntry(id: string): void {
  setState(s => ({ ...s, logEntries: s.logEntries.filter(e => e.id !== id) }))
}

export function addPlannedEntry(date: string, ref: EntryRef, quantity: number): void {
  setState(s => ({ ...s, plannedEntries: [...s.plannedEntries, { id: crypto.randomUUID(), date, ref, quantity }] }))
}

export function appendPlannedEntries(entries: PlannedEntry[]): void {
  setState(s => ({ ...s, plannedEntries: [...s.plannedEntries, ...entries] }))
}

export function saveMeal(name: string, items: MealItem[]): Meal {
  const meal: Meal = { id: crypto.randomUUID(), name, items }
  setState(s => ({ ...s, meals: [...s.meals, meal] }))
  return meal
}

export function logWeight(date: string, valueKg: number): void {
  setState(s => ({ ...s, weightEntries: upsertWeight(s.weightEntries, date, valueKg) }))
}

export function appendTargetRecords(records: TargetRecord[]): void {
  setState(s => ({ ...s, targetRecords: [...s.targetRecords, ...records] }))
}

export function updateSettings(patch: Partial<Settings>): void {
  setState(s => ({ ...s, settings: { ...s.settings, ...patch } }))
}
```

- [ ] **Step 5: Run tests** — `npx vitest run src/data` → all data-layer tests PASS.
- [ ] **Step 6: Commit** — `git add src/data && git commit -m "feat: add localStorage store, actions, and wireframe seed data"`

---

### Task 10: App shell, routing, navigation

**Files:**
- Create: `src/ui/AppShell.tsx`, `src/ui/BottomNav.tsx`, `src/ui/WebToolbar.tsx`, `src/ui/CartContext.tsx`, `src/ui/icons.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/ui/AppShell.test.tsx`

**Interfaces:**
- Consumes: `useAppState`, `shoppingListForPlan`, `makeDb` (cart badge count = number of shopping items for the current 7-day plan starting today).
- Produces:
  - Routes: `/track`, `/plan`, `/weight`, `/settings`; `/` redirects to `/plan` when `window.matchMedia('(min-width: 768px)').matches`, else `/track` (specs/01).
  - `CartContext` with `{ cartOpen: boolean; openCart(): void; closeCart(): void }`. `openCart` also navigates to `/plan` (panel is an overlay on the planner, specs/04).
  - `<AppShell>` wraps all routes: renders children in a scrollable main area; on `<md` shows `<BottomNav/>` (fixed bottom, `border-t-2 border-ink bg-paper`, 4 items Track/Plan/Weight/Cart per specs/01 — active = filled ink icon + `text-ink font-bold` 9px label; inactive = ghost outline icon + `text-faint` label); on `md+` shows `<WebToolbar/>` (brand wordmark left; right: `Tracking · Planning · Weight` text links — active `text-ink font-semibold border-b-2 border-ink`, inactive `text-faint`; then cart button `border-2 border-ink rounded-md` with `bg-alert` white count badge; then ⚙ box linking `/settings`).
  - `src/ui/icons.tsx`: tiny inline-SVG components `TrackIcon` (rounded square), `PlanIcon` (square), `WeightIcon` (circle), `CartIcon` (🛒 emoji span is acceptable per wireframe), `GearIcon` (⚙ emoji span), each accepting `className`/`filled`.

- [ ] **Step 1: Write failing test**

```tsx
// src/ui/AppShell.test.tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { resetForTests } from '../data/store'
import { seedState } from '../data/seed'

beforeEach(() => resetForTests(seedState('2026-07-03')))

test('bottom nav exposes exactly four destinations', () => {
  render(<MemoryRouter initialEntries={['/track']}><AppRoutes /></MemoryRouter>)
  for (const label of ['Track', 'Plan', 'Weight', 'Cart']) {
    expect(screen.getByText(label)).toBeInTheDocument()
  }
  expect(screen.queryByText('Settings')).not.toBeInTheDocument() // settings is the separate gear icon
})

test('web toolbar shows cart badge count', () => {
  render(<MemoryRouter initialEntries={['/plan']}><AppRoutes /></MemoryRouter>)
  expect(screen.getByTestId('cart-badge').textContent).toMatch(/^\d+$/)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL (`AppRoutes` not exported).

- [ ] **Step 3: Implement**

`src/App.tsx` exports `AppRoutes` (Routes + AppShell + placeholder screen stubs `<div>Tracking</div>` etc. that later tasks replace) and default `App` wrapping `BrowserRouter`; `/` uses a `<RootRedirect/>` component calling `matchMedia`. `main.tsx` renders `<App/>`.

`src/ui/CartContext.tsx`:

```tsx
import { createContext, useContext, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

const Ctx = createContext<{ cartOpen: boolean; openCart(): void; closeCart(): void }>({ cartOpen: false, openCart() {}, closeCart() {} })

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false)
  const navigate = useNavigate()
  const openCart = () => { navigate('/plan'); setCartOpen(true) }
  const closeCart = () => setCartOpen(false)
  return <Ctx.Provider value={{ cartOpen, openCart, closeCart }}>{children}</Ctx.Provider>
}

export const useCart = () => useContext(Ctx)
```

`BottomNav` uses `NavLink` for Track/Plan/Weight and a `<button onClick={openCart}>` for Cart. `WebToolbar` computes badge:

```tsx
const state = useAppState()
const db = makeDb(state.foods, state.meals)
const today = todayISO()
const weekDates = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, i)))
const count = shoppingListForPlan(state.plannedEntries.filter(p => weekDates.has(p.date)), db).length
// badge: <span data-testid="cart-badge" className="absolute -top-1.5 -right-1.5 bg-alert text-white text-[9px] font-bold rounded-full w-4 h-4 grid place-items-center">{count}</span>
```

Brand wordmark: `<span className="italic font-semibold text-lg" style={{ fontFamily: "'Segoe Script','Bradley Hand',cursive" }}>Food Tracker</span>`.

Shell layout: `<div className="min-h-dvh md:max-w-6xl md:mx-auto"><WebToolbar className="hidden md:flex"/><main className="pb-20 md:pb-0">{children}</main><BottomNav className="md:hidden"/></div>` — WebToolbar is rendered by the planner card per specs/03, so for non-planner web routes render it as a plain top bar. Keep it simple: AppShell always renders WebToolbar on `md+` at top; the planner's own card starts below it.

- [ ] **Step 4: Run tests** — PASS. Also `npx vitest run` (whole suite) → PASS.
- [ ] **Step 5: Visual check** — `npm run dev`; verify: narrow viewport shows bottom nav with 4 items + active states; wide viewport shows top-right nav + cart badge + gear; `/` redirects per width.
- [ ] **Step 6: Commit** — `git commit -am "feat: add responsive app shell with bottom nav, web toolbar, cart context"`

---

### Task 11: Shared UI atoms + Add/Search flow

**Files:**
- Create: `src/ui/atoms.tsx` (StatChip, MacroBar, Eyebrow, ProgressBar), `src/ui/AddSearchSheet.tsx`
- Test: `src/ui/AddSearchSheet.test.tsx`

**Interfaces:**
- Consumes: `searchItems`, `statsForRef`, store actions.
- Produces:

```tsx
// atoms.tsx
export function StatChip({ children }: { children: ReactNode })       // bg-stat rounded px-1.5 text-[11px] font-bold
export function MacroBar({ stats, className }: { stats: MacroStats; className?: string })
  // h-[5px] rounded flex overflow-hidden; three segments flex-grow proportional to protein/carbs/fat,
  // colors bg-macro-p / bg-macro-c / bg-macro-f
export function Eyebrow({ children })                                  // text-[10px] font-bold uppercase tracking-[.5px] text-faint
export function ProgressBar({ pct }: { pct: number })                  // h-2 rounded-[5px] bg-fill-track, fill bg-ink, width capped 100%

// AddSearchSheet.tsx
export function AddSearchSheet(props: {
  open: boolean
  onClose(): void
  onPick(ref: EntryRef, quantity: number): void   // caller decides log vs plan
  title: string                                    // e.g. 'Add to 8:00' or 'Add meal · Mon 24'
})
```

Sheet behavior: fixed bottom sheet (mobile) / centered dialog (md+), `border-2 border-ink rounded-t-xl bg-paper shadow-card`; auto-focused input with placeholder `Search food or meal…`; results from `searchItems(query, foods, meals, logEntries)`; each row shows name (foods with `text-ink-soft`), a `meal` tag chip (`text-[9px] border border-border-2 rounded px-1 text-faint`) for meals, and kcal for the default quantity on the right in `text-faint`. Tapping a row calls `onPick(ref, defaultQty)` where defaultQty = food.servingSize for foods, 1 for meals, then closes. Empty query shows nothing; no results shows `No matches` in `text-ghost`.

- [ ] **Step 1: Write failing test**

```tsx
// src/ui/AddSearchSheet.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddSearchSheet } from './AddSearchSheet'
import { resetForTests } from '../data/store'
import { seedState } from '../data/seed'

beforeEach(() => resetForTests(seedState('2026-07-03')))

test('search, rank, and pick', async () => {
  const onPick = vi.fn()
  render(<AddSearchSheet open onClose={() => {}} onPick={onPick} title="Add to 8:00" />)
  await userEvent.type(screen.getByPlaceholderText('Search food or meal…'), 'chicken')
  const rows = await screen.findAllByRole('button', { name: /chicken/i })
  // 'Chicken salad' was tracked at 12:00 today -> ranks first
  expect(rows[0]).toHaveTextContent('Chicken salad')
  await userEvent.click(rows[0])
  expect(onPick).toHaveBeenCalledWith({ kind: 'meal', id: 'chicken-salad' }, 1)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.
- [ ] **Step 3: Implement** atoms + sheet per the interface block. MacroBar segment widths: `style={{ flexGrow: Math.max(stats.protein, 0.01) }}` etc. Sheet root: return `null` when `!open`; backdrop `fixed inset-0 bg-[rgba(40,38,34,.18)]` with `onClick={onClose}`.
- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `git commit -am "feat: add shared UI atoms and add/search sheet with recency ranking"`

---

### Task 12: Meal Tracking screen (mobile core loop)

**Files:**
- Create: `src/screens/Tracking.tsx`
- Modify: `src/App.tsx` (replace `/track` stub)
- Test: `src/screens/Tracking.test.tsx`

**Interfaces:**
- Consumes: `useAppState`, `makeDb`, `totalStats`, `statsForRef`, `round`, `resolveTarget`, `formatStepper`, `formatSlot`, `AddSearchSheet`, `StatChip`, `MacroBar`, `ProgressBar`, `addLogEntry`.
- Produces: `/track` route content.

Layout per specs/02 (top → bottom), all inside `max-w-md mx-auto`:
1. **Top bar**: `‹` button · `{formatStepper(viewDate)}` centered · `›` button · gear link (`22px` rounded square `border-[1.5px] border-faint`) to `/settings`. `border-b-2 border-ink`.
2. **Day total card**: `border-2 border-ink rounded-xl shadow-card bg-paper p-3 m-3`. Line 1: `<span className="text-[26px] font-bold">{kcal.toLocaleString('en-US')}</span><span className="text-faint text-xs"> / {target.kcal.toLocaleString('en-US')} kcal · target</span>`. Then `<ProgressBar pct={kcal/target.kcal*100}/>` (cap fill at 100%, stays ink — no new color when over). Then macro row `P {p}/{tp} · C {c}/{tc} · F {f}/{tf}` (bold letter, `text-[11px]`, values `text-muted`).
3. **Timeline**: slots = every hour from `settings.timelineRange.startHour` to `endHour`, UNION any `hourSlot` outside the range that has entries for `viewDate` (visible/editable history per PRD §7.1); sorted ascending. Each slot row (`border-b border-dashed border-line py-2 px-3`):
   - Empty: `<span className="text-faint w-[38px]">{formatSlot(h)}</span> <span className="text-ghost">—</span>` + right-aligned `+` circle (`border-[1.5px] border-ghost text-ghost rounded-full w-6 h-6`).
   - Filled: bold time (38px wide) · `<StatChip>{slotKcal}</StatChip>` · `<MacroBar stats={slotStats} className="w-16"/>` · filled `+` (`bg-ink text-paper rounded-full w-6 h-6`). Below, per entry, `pl-[45px]` row: left `{name} · {qtyLabel}` (`text-ink-soft text-[13px]`, plus `meal` tag chip for meals), right `{kcal} · P{p} C{c} F{f}` (`text-faint text-[10px]`). qtyLabel = `80g` for foods (quantity + unit, no space per wireframe), omitted for meals.
4. **Pinned search bar**: fixed above bottom nav (`bottom-14 md:bottom-0`), `border-t-2 border-ink bg-paper-2 px-3 py-2 text-faint`: `🔍 Search food or meal…` — a button that opens the sheet for the current hour (clamped into the configured range).
5. Bottom nav from shell (Track active).

Behavior: `viewDate` state defaults `todayISO()`; arrows ±1 day. Each `+` opens `AddSearchSheet` with `title={'Add to ' + formatSlot(h)}`; `onPick` → `addLogEntry(viewDate, h, ref, qty)`.

- [ ] **Step 1: Write failing test**

```tsx
// src/screens/Tracking.test.tsx
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Tracking from './Tracking'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><Tracking /></MemoryRouter>)

test('day card shows derived total vs resolved target', () => {
  setup()
  // seed today: oats(300)+banana(105)+chicken salad(330+160=490... derived) — just assert format
  expect(screen.getByTestId('day-total')).toHaveTextContent(/ \/ 2,\d{3} kcal · target/)
})

test('timeline renders configured range and seeded entries', () => {
  setup()
  expect(screen.getByText('7:00')).toBeInTheDocument()
  expect(screen.getByText('22:00')).toBeInTheDocument()
  expect(screen.queryByText('6:00')).not.toBeInTheDocument()
  expect(screen.getByText(/Rolled oats/)).toBeInTheDocument()
  expect(screen.getAllByText('meal').length).toBeGreaterThan(0) // chicken salad tag
})

test('+ adds an entry to that slot', async () => {
  setup()
  const slot15 = screen.getByTestId('slot-15')
  await userEvent.click(within(slot15).getByRole('button', { name: '+' }))
  await userEvent.type(screen.getByPlaceholderText('Search food or meal…'), 'banana')
  await userEvent.click((await screen.findAllByRole('button', { name: /banana/i }))[0])
  expect(getState().logEntries.some(e => e.hourSlot === 15)).toBe(true)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.
- [ ] **Step 3: Implement** `Tracking.tsx` per layout above; give the day card `data-testid="day-total"` and each slot row `data-testid={'slot-' + h}`; wire into `/track`.
- [ ] **Step 4: Run tests** — PASS (adjust the day-card regex only if number formatting differs — target format is `1,840 / 2,100 kcal · target`).
- [ ] **Step 5: Visual check** — dev server at 390px width: compare against `reference/screens/01-mobile-tracking-weight-settings.png` left phone (stat chip yellow, macro bars, dashed dividers, pinned search, `+` circles).
- [ ] **Step 6: Commit** — `git commit -am "feat: add mobile meal tracking timeline screen"`

---

### Task 13: Meal Planning screen (web 7-day planner)

**Files:**
- Create: `src/screens/Planning.tsx`, `src/ui/CopyMenu.tsx`
- Modify: `src/App.tsx` (replace `/plan` stub)
- Test: `src/screens/Planning.test.tsx`

**Interfaces:**
- Consumes: `useAppState`, planner helpers (Task 6), stats, `resolveTarget`, `formatDayCol`, `formatWeekRange`, `AddSearchSheet`, `appendPlannedEntries`, `addPlannedEntry`, `useCart`.
- Produces: `/plan` route content; `Planning` renders `<ShoppingPanel/>` mount point (Task 14 fills it).

Layout per specs/03: page shows a full-width card `border-[2.5px] border-ink rounded-xl shadow-card bg-paper m-4`:
1. Sub toolbar (`border-b-[1.5px] border-line-2 px-4 py-2 flex justify-between`): `formatWeekRange(today)` (bold) left; right: `Copy day ▾` and `Copy week ▾` buttons (`border-[1.5px] border-ink rounded-[7px] px-2.5 py-1 text-xs font-semibold`). (The main web toolbar with brand + nav comes from AppShell above the card.)
2. Columns: `flex gap-2 p-3.5`, 7 children `flex-1 min-w-0`, days = today…today+6:
   - Header `border-b-2 border-ink pb-1 mb-2`: `<div className="font-bold text-sm">{formatDayCol(d)}</div>` then day stats: entries present → `<StatChip>{kcal.toLocaleString('en-US')}</StatChip> <span className="text-faint text-[11px]">/ {target}</span>`; empty → `<span className="text-ghost text-[11px]">— / {target}</span>`.
   - Meal cards: `border-[1.5px] border-border-3 rounded-[7px] p-2 mb-2` — name `font-semibold text-xs` (resolve ref name from db) + row of `{kcal}` `text-faint text-[10px]` + `<MacroBar className="w-12"/>`.
   - Add slot: `border-[1.5px] border-dashed border-ghost rounded-[7px] p-2 text-faint text-xs` button `+ add meal` → `AddSearchSheet` (`onPick` → `addPlannedEntry(d, ref, qty)`).
3. `CopyMenu` (shared by both buttons): dropdown under the button, `border-2 border-ink rounded-lg bg-paper shadow-card text-xs`. Contents:
   - `From: <select>` of the 7 visible days (default today) — for Copy week the select is hidden (source = visible week).
   - Option rows: `Next working day`, `Same day next week` (for week: `Next week`), and a `<input type="date">` row `Pick a date…`.
   - Confirm applies `copyDay(planned, from, target)` / `copyWeek(planned, today, targetWeekStart)` via `appendPlannedEntries` (append, never overwrite), then closes.

- [ ] **Step 1: Write failing test**

```tsx
// src/screens/Planning.test.tsx
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Planning from './Planning'
import { CartProvider } from '../ui/CartContext'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'
import { addDays } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><CartProvider><Planning /></CartProvider></MemoryRouter>)

test('renders 7 day columns with stats or empty placeholder', () => {
  setup()
  expect(screen.getAllByTestId(/^day-col-/)).toHaveLength(7)
  expect(screen.getAllByText('+ add meal').length).toBe(7)
  expect(screen.getAllByText(/— \//).length).toBeGreaterThan(0) // empty later days
})

test('copy day appends to target day', async () => {
  setup()
  const before = getState().plannedEntries.length
  const todayCount = getState().plannedEntries.filter(p => p.date === todayISO()).length
  await userEvent.click(screen.getByRole('button', { name: /copy day/i }))
  await userEvent.click(await screen.findByRole('button', { name: /same day next week/i }))
  expect(getState().plannedEntries.length).toBe(before + todayCount)
  expect(getState().plannedEntries.filter(p => p.date === addDays(todayISO(), 7)).length).toBe(todayCount)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.
- [ ] **Step 3: Implement** `CopyMenu.tsx` + `Planning.tsx` (columns get `data-testid={'day-col-' + iso}`); wire `/plan`.
- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Visual check** — wide viewport vs `reference/screens/02-meal-planning-web.png`: toolbar, week range, copy buttons, 7 columns, ghost `— / 2,300` on empty days, per-day targets differ Fri/Sat/Sun.
- [ ] **Step 6: Commit** — `git commit -am "feat: add 7-day meal planning screen with append-only copy day/week"`

---

### Task 14: Shopping list panels (checklist + build-meals + save modal)

**Files:**
- Create: `src/screens/ShoppingPanel.tsx` (Panel A + Panel B + SaveMealModal in one file is fine — split if >250 lines)
- Modify: `src/screens/Planning.tsx` (render `<ShoppingPanel/>` when `cartOpen`)
- Test: `src/screens/ShoppingPanel.test.tsx`

**Interfaces:**
- Consumes: `useCart`, `shoppingListForPlan`, `groupByCategory`, `formatQty`, `saveMeal`, `appendPlannedEntries`, `addDays`, `dayOfWeek`, `formatDayCol`.
- Produces: slide-in overlay on `/plan`.

**Panel A — grouped checklist (default view)** per specs/04:
- Backdrop `fixed inset-0 bg-[rgba(40,38,34,.18)]` (click closes); panel `fixed right-0 top-0 h-full w-[360px] bg-paper border-l-[2.5px] border-ink shadow-panel flex flex-col`.
- Header: `🛒` + `Shopping List` (brand-script style, same wordmark treatment) + `✕` close button; `border-b-2 border-ink`.
- Body: `groupByCategory(shoppingListForPlan(weekPlanned, db))` → per group an `<Eyebrow>` then rows (`border-b border-dashed border-line py-2 flex items-center gap-2`): checkbox button `w-4 h-4 border-[1.5px] border-ink rounded` (checked: `bg-ink text-paper` with `✓`), name (`checked && 'text-ghost line-through'`), right `formatQty` in `text-faint`. Checked state is component-local `useState<Set<string>>` (not persisted — MVP).
- Footer: inert row `border-t border-line-2 p-3 text-faint` — a disabled toggle pill + `Shopping mode` + `<span className="text-[8px] bg-fill-track text-ghost rounded px-1">POST-MVP</span>`. Below it, secondary button `Build meals from items` → switches to Panel B.

**Panel B — build meals from items** per specs/04:
- Header `Build meals from items` + `✕` (closes whole panel); `‹` back returns to Panel A.
- `SELECTED ITEMS` eyebrow → all plan shopping items, each row: checkbox (default: checked for the first two PROTEIN/GRAINS items if present, else all checked — simplest: all checked by default), name, `− {qty} {unit} +` stepper (step = 10 for g/ml, 1 for unit; min step floor 0).
- `Split into [N meals]` control: `−/+` on N (default 4, min 1), followed by computed hint `≈ {…} each` listing per-item portion = qty/N rounded, e.g. `≈ 125g + 83g each` (join item portions with ` + `).
- `ASSIGN TO (next week)` eyebrow → 7 chips for next week's Mon–Sun (`addDays(startOfNextWeek, i)`; startOfNextWeek = next Monday after today). Selected chip: `bg-stat border-[1.5px] border-ink rounded-md px-2 py-1 text-xs font-bold` with `+1` under label; unselected: `border-[1.5px] border-dashed border-ghost text-faint`. Cap selected days at N; auto-select first N weekdays initially.
- Footer: `💾 Save as meal` (secondary, `border-[1.5px] border-ink rounded-[7px]`) opens SaveMealModal; `Create {N} → assign` (primary, `bg-ink text-paper rounded-[7px] font-semibold`, disabled unless selectedDays.length === N). On create: build per-portion items `{ foodId, quantity: itemQty / N }`, `saveMeal(nameFromModalOrAuto, portionItems)` where auto-name = item names joined `' + '` (e.g. `Chicken breast + Basmati rice`), then `appendPlannedEntries(selectedDays.map(d => ({ id: uuid, date: d, ref: { kind: 'meal', id: meal.id }, quantity: 1 })))`, close panel.

**SaveMealModal** per specs/04: centered over panel, backdrop `bg-[rgba(40,38,34,.4)]`; box `border-[2.5px] border-ink rounded-xl bg-paper p-4 w-80`. Header `Save as meal` + `✕`. `MEAL NAME` eyebrow + text input placeholder `e.g. Chicken & rice bowl`. Sub-line `{n} items · {names joined ', '}` in `text-faint text-xs`. Footer `Cancel` / `Save meal` (primary saves the meal immediately via `saveMeal` with current per-portion items and closes modal; the saved meal is then reusable in search).

- [ ] **Step 1: Write failing test**

```tsx
// src/screens/ShoppingPanel.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Planning from './Planning'
import { CartProvider } from '../ui/CartContext'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

async function openPanel() {
  render(<MemoryRouter initialEntries={['/plan']}><CartProvider><Planning /></CartProvider></MemoryRouter>)
  await userEvent.click(screen.getByTestId('open-cart'))
}

test('panel lists plan ingredients grouped by category', async () => {
  await openPanel()
  expect(screen.getByText('Shopping List')).toBeInTheDocument()
  expect(screen.getByText('PROTEIN')).toBeInTheDocument()
  expect(screen.getByText('Chicken breast')).toBeInTheDocument()
  expect(screen.getByText('Shopping mode')).toBeInTheDocument() // inert post-MVP row
})

test('checking an item strikes it through', async () => {
  await openPanel()
  await userEvent.click(screen.getByTestId('check-chicken-breast'))
  expect(screen.getByText('Chicken breast')).toHaveClass('line-through')
})

test('build meals: create N and assign appends planned meals', async () => {
  await openPanel()
  await userEvent.click(screen.getByRole('button', { name: /build meals from items/i }))
  const before = getState().plannedEntries.length
  const mealsBefore = getState().meals.length
  await userEvent.click(screen.getByRole('button', { name: /create 4 → assign/i }))
  expect(getState().meals.length).toBe(mealsBefore + 1)
  expect(getState().plannedEntries.length).toBe(before + 4)
})
```

(Planning's cart trigger — the planner-card cart icon or toolbar button — gets `data-testid="open-cart"`.)

- [ ] **Step 2: Run to verify failure** — FAIL.
- [ ] **Step 3: Implement** per the three blocks above; row checkboxes get `data-testid={'check-' + foodId}`.
- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Visual check** — vs `reference/screens/03-shopping-list-checklist.png` and `04-shopping-build-meals.png`: slide-in from right, dim backdrop, grouped eyebrows, strikethrough, steppers, yellow day chips with `+1`, footer buttons, save modal.
- [ ] **Step 6: Commit** — `git commit -am "feat: add shopping list panel with checklist and build-meals-from-items flow"`

---

### Task 15: Weight Tracking screen

**Files:**
- Create: `src/screens/Weight.tsx`, `src/ui/TrendChart.tsx`
- Modify: `src/App.tsx` (replace `/weight` stub)
- Test: `src/screens/Weight.test.tsx`

**Interfaces:**
- Consumes: `useAppState`, `logWeight`, `weightDelta`, `toDisplay`, `fromDisplay`, `formatStepper`, `Eyebrow`.
- Produces: `/weight` route content; `TrendChart({ entries, unit })` — pure SVG polyline.

Layout per specs/05, `max-w-md mx-auto`:
1. Top bar: `Weight` title left, gear right, `border-b-2 border-ink`.
2. Log card `border-2 border-ink rounded-xl shadow-card bg-paper p-3 m-3`: `<Eyebrow>TODAY · {formatStepper(today).replace(' ·', '')}</Eyebrow>` — exact wireframe copy is `TODAY · Tue Jun 24`, i.e. `DAYS[dow] MONTHS[m] date` — implement `formatWeightEyebrow(iso)` inline returning `` `TODAY · ${DAYS} ${MON} ${d}` `` via dates helpers. Then a row: numeric input (`border-[1.5px] border-ink rounded-lg text-2xl font-bold w-32 px-2`, suffix unit label `text-faint text-xs`) prefilled with today's entry if any, + `Save` button (`bg-ink text-paper rounded-lg px-4 font-semibold`, disabled when input empty/NaN). Helper line `One entry per day · editable` (`text-faint text-[11px]`).
3. Trend: `<Eyebrow>LAST 14 DAYS</Eyebrow>` + `TrendChart` in `border-[1.5px] border-line rounded-lg p-2` — SVG `viewBox="0 0 300 80"`, polyline `fill="none" stroke="#2b2b2b" strokeWidth="1.5"` over last 14 entries min/max-normalized with 8px padding, last point `<circle r="3" fill="#2b2b2b"/>`; x-axis end labels first/last entry dates (`Jun 11` format) in `text-faint text-[9px]`. Hide section when <2 entries.
4. History: `<Eyebrow>HISTORY</Eyebrow>` + rows newest-first: `{Day} · {Mon D}` left, `{value} {unit}` bold, delta chip right — `null` → nothing; `< 0` → `text-pos` `−0.3`; `>= 0` → `text-faint` `+0.1` (use U+2212 minus per wireframe). Hide when no entries.
5. Save: `logWeight(todayISO(), fromDisplay(inputValue, unit))` — same-day save edits in place (helper copy).

- [ ] **Step 1: Write failing test**

```tsx
// src/screens/Weight.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Weight from './Weight'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { todayISO } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><Weight /></MemoryRouter>)

test('shows log card, trend, and history with deltas', () => {
  setup()
  expect(screen.getByText('One entry per day · editable')).toBeInTheDocument()
  expect(screen.getByText('LAST 14 DAYS')).toBeInTheDocument()
  expect(screen.getByText('HISTORY')).toBeInTheDocument()
  expect(screen.getAllByText(/^[−+]\d\.\d$/).length).toBeGreaterThan(0)
})

test('re-saving today edits in place', async () => {
  setup()
  const input = screen.getByRole('spinbutton')
  await userEvent.clear(input)
  await userEvent.type(input, '73.9')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  const todays = getState().weightEntries.filter(w => w.date === todayISO())
  expect(todays).toHaveLength(1)
  expect(todays[0].valueKg).toBeCloseTo(73.9, 1)
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.
- [ ] **Step 3: Implement** `TrendChart.tsx` + `Weight.tsx`; wire `/weight`.
- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Visual check** — vs middle phone of `reference/screens/01-mobile-tracking-weight-settings.png`: input + Save row, monochrome polyline with end dot, history rows with green loss deltas.
- [ ] **Step 6: Commit** — `git commit -am "feat: add weight tracking screen with trend chart and history"`

---

### Task 16: Settings screen

**Files:**
- Create: `src/screens/SettingsScreen.tsx`
- Modify: `src/App.tsx` (replace `/settings` stub)
- Test: `src/screens/SettingsScreen.test.tsx`

**Interfaces:**
- Consumes: `useAppState`, `updateSettings`, `appendTargetRecords`, `resolveTarget`, `DEFAULT_TARGET`, `Eyebrow`.
- Produces: `/settings` route content.

Layout per specs/06, `max-w-md mx-auto`:
- Top bar `‹ Settings` (back = `navigate(-1)`), `border-b-2 border-ink`.
- Sections stack, `m-3 space-y-3`. Expanded section: `border-2 border-ink rounded-xl bg-paper p-3`; collapsed: `border-[1.5px] border-border-2 rounded-xl bg-paper p-3 flex justify-between` with `›` chevron (click expands). Local `useState<string | null>` for which collapsed section is expanded; **Target Macros** and **Meal Tracking** start expanded (wireframe), **Meal Planning**, **Shopping List** collapsed (expanding shows `text-faint text-xs` `No settings yet`), **Weight Tracking** shows the unit control inline.

**Target Macros section** (PRD §7.4 — critical semantics):
- Current values = `resolveTarget(targetRecords, todayISO())` for the base tiles; per-day kcal values = `resolveTarget(targetRecords, <next occurrence of each dow>)`.
- Four editable tiles (number inputs): `KCAL` (emphasized `border-[1.5px] border-ink`), `P` `C` `F` (`border-[1.5px] border-border-2`), each tile: value (bold, 15px) over label (`text-[9px] text-faint uppercase`).
- Toggle **Custom per day of week** (styled switch: `w-9 h-5 rounded-full` track `bg-ink` when on / `bg-fill-track` off, sliding `bg-paper` knob), state = `settings.customPerDay`.
- When ON: `Mon…Sun` row of 7 small tiles, each label + kcal input (`text-[10px]`); selected/focused tile `border-[1.5px] border-ink`, others `border-border-2`.
- Footer note exact copy: `Recurring weekly template · applies to all future weeks. Past days keep their original target.` (`text-faint text-[10px]`).
- **Write semantics (append-only, per Task 4 latest-wins):**
  - Editing base tiles with toggle OFF → append one `{ scope:'all', setAt: now, targets }`.
  - Toggling ON → `updateSettings({customPerDay:true})` + append 7 `dow` records seeded from current resolved per-day values.
  - Editing a day tile (ON) → append one `{ scope:'dow', dayOfWeek, setAt: now, targets: { ...currentBase, kcal: newKcal } }`.
  - Editing base tiles with toggle ON → append the `all` record **plus** 7 refreshed `dow` records (new macros, each day keeping its kcal) so per-day customization survives latest-wins.
  - Toggling OFF → `updateSettings({customPerDay:false})` + append one `all` record with current base values (newer than all `dow` records → uniform again).
  - Apply on input blur / toggle change (no explicit save button in wireframe).

**Meal Tracking section**: `Timeline hours` label + two steppers `− {formatHour(startHour)} +` `to` `− {formatHour(endHour)} +` (`border-[1.5px] border-ink rounded-md`); constraints `0 <= start < end <= 23`; writes `updateSettings({ timelineRange })`.

**Weight Tracking section**: `Unit` + segmented control `kg | lb` (`border-[1.5px] border-ink rounded-md overflow-hidden`, active segment `bg-ink text-paper`); writes `updateSettings({ weightUnit })`.

- [ ] **Step 1: Write failing test**

```tsx
// src/screens/SettingsScreen.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SettingsScreen from './SettingsScreen'
import { resetForTests, getState } from '../data/store'
import { seedState } from '../data/seed'
import { resolveTarget } from '../data/targets'
import { todayISO, addDays, dayOfWeek } from '../data/dates'

beforeEach(() => resetForTests(seedState(todayISO())))

const setup = () => render(<MemoryRouter><SettingsScreen /></MemoryRouter>)

test('renders all five feature sections and the template note', () => {
  setup()
  for (const s of ['Target Macros', 'Meal Tracking', 'Meal Planning', 'Shopping List', 'Weight Tracking']) {
    expect(screen.getByText(s)).toBeInTheDocument()
  }
  expect(screen.getByText(/Past days keep their original target\./)).toBeInTheDocument()
})

test('editing kcal appends a record; history is never mutated', async () => {
  setup()
  const before = getState().targetRecords.length
  const kcal = screen.getByLabelText('KCAL')
  await userEvent.clear(kcal)
  await userEvent.type(kcal, '2000')
  await userEvent.tab()
  expect(getState().targetRecords.length).toBeGreaterThan(before)
  // past day (before setAt) still resolves to old target
  expect(resolveTarget(getState().targetRecords, addDays(todayISO(), -1)).kcal).not.toBe(2000)
})

test('timeline hour stepper updates settings', async () => {
  setup()
  await userEvent.click(screen.getByTestId('start-hour-minus'))
  expect(getState().settings.timelineRange.startHour).toBe(6)
})

test('weight unit segmented control', async () => {
  setup()
  await userEvent.click(screen.getByRole('button', { name: 'lb' }))
  expect(getState().settings.weightUnit).toBe('lb')
})
```

- [ ] **Step 2: Run to verify failure** — FAIL.
- [ ] **Step 3: Implement** per layout + write-semantics above (KCAL input gets `aria-label="KCAL"`, steppers `data-testid="start-hour-minus"` etc.); wire `/settings`.
- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Visual check** — vs right phone of `reference/screens/01-mobile-tracking-weight-settings.png`: tiles, toggle, Mon–Sun row, section borders, kg|lb control.
- [ ] **Step 6: Commit** — `git commit -am "feat: add settings screen with append-only target macro history"`

---

### Task 17: Final verification + polish pass

**Files:**
- Modify: `README.md` (add run/test instructions section), any fixups.

- [ ] **Step 1: Full test suite** — `npx vitest run` → all green.
- [ ] **Step 2: Production build** — `npm run build` → succeeds, no TS errors.
- [ ] **Step 3: Manual walkthrough** (dev server, both widths) against all four PNGs in `design_handoff_food_tracker/reference/screens/`:
  - `/track` mobile: stepper, day card vs target, timeline, add via `+` and pinned search, `meal` tags.
  - Settings → narrow timeline range to 8am–9pm → tracking still shows the earlier 8:00-logged... (seed logs at 8:00 — instead set range to 9am start and confirm the 8:00 seeded entries remain visible while 7:00 disappears). PRD §7.1 history rule.
  - `/plan` web: 7 columns, per-day targets (Fri/Sat/Sun differ), add meal, copy day/week appends.
  - Cart: badge count, panel A grouping/checking, panel B split + assign creates meal + planned entries, save-as-meal name flows into search results on `/track`.
  - `/weight`: log, edit same day, deltas, trend.
  - Refresh browser → everything persists (localStorage).
- [ ] **Step 4: Grep guards** — `grep -ri caveat src/` → no hits; `grep -rn "shadow-" src/ | grep -v "shadow-card\|shadow-panel"` → no stray shadows.
- [ ] **Step 5: Update `README.md`** — append a "Development" section: `npm install`, `npm run dev`, `npm test`, `npm run build`, note the `feat/food-tracker-mvp` branch and `docs/specs/` location.
- [ ] **Step 6: Commit** — `git commit -am "chore: final verification pass and README dev instructions"`

---

## Self-Review Notes

- **Spec coverage:** 00 tokens→Task 1; 01 nav→Task 10; 02 tracking→Tasks 11–12; 03 planning→Task 13; 04 shopping→Task 14; 05 weight→Tasks 8, 15; 06 settings→Tasks 4, 16; 07 data model→Tasks 2–9. README steps: branch (done before plan), scaffold→Task 1, specs copy→Task 1, screen order preserved.
- **Known deliberate simplifications (MVP):** add-flow uses default serving quantities (tap-to-add) rather than a quantity editor; shopping checklist checked-state is session-local; "Add meal" via Settings (PRD glossary) is satisfied by save-as-meal + logging flows — meals are creatable from the shopping flow and reusable everywhere. Surface these at review if the owner wants more.
- **Type consistency check:** `EntryRef {kind,id}` used identically in search/stats/store/screens; `Db` from `makeDb` shared; `formatQty` only in shopping; per-day target writes always full `MacroStats`.
